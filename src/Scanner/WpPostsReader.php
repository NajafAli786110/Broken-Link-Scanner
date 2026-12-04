<?php
/**
 * Read post and save links in table.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Scanner;

use EngineWP\BrokenLinkScanner\Database\LinksTable;

/**
 * Walks every published post and page and stores the links found in them.
 *
 * Links are saved unchecked (last_checked NULL) so the background
 * checker can pick them up later.
 */
class WpPostsReader {

	/**
	 * Reads published posts and pages 50 at a time and saves their links.
	 *
	 * Pages through the table by ID so memory stays flat on large sites.
	 *
	 * @return void
	 */
	public function reader() {
		global $wpdb;

		$offset = 0;
		$limit  = 50;

		$links_table     = new LinksTable();
		$links_extractor = new LinkExtractor();

		while ( true ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Batch read during a scan; caching would only waste memory.
			$post_data = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT ID, post_content FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_type IN ('post', 'page') ORDER BY ID LIMIT %d OFFSET %d",
					$limit,
					$offset
				),
				ARRAY_A
			);

			if ( count( $post_data ) === 0 ) {
				break;
			}

			foreach ( $post_data as $post ) {
				$post_id = (int) $post['ID'];
				$content = $post['post_content'];

				$post_links = $links_extractor->extract( $content );

				foreach ( $post_links as $link ) {
					$links_table->add_link( $post_id, $link );
				}
			}

			if ( count( $post_data ) < $limit ) {
				break;
			}

			$offset += $limit;
		}

		if ( ! as_has_scheduled_action( 'bls_check_batch' ) ) {
			as_enqueue_async_action(
				'bls_check_batch',
				array(),
				'broken-link-scanner'
			);
		}
	}
}
