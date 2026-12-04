<?php
/**
 * Background job that checks links in small batches.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Background;

use EngineWP\BrokenLinkScanner\Database\LinksTable;
use EngineWP\BrokenLinkScanner\Scanner\LinkChecker;

/**
 * Runs on the bls_check_batch Action Scheduler hook.
 *
 * Each run checks one batch of unchecked links, then queues the next run
 * while unchecked links remain, so no single request runs long.
 */
class ScanWorker {

	/**
	 * Links checked per job.
	 */
	const BATCH_SIZE = 20;

	/**
	 * Checks one batch of unchecked links and saves their status codes.
	 *
	 * @return void
	 */
	public function process_batch() {
		$link_table = new LinksTable();

		$urls = $link_table->get_unchecked_links( self::BATCH_SIZE );

		if ( count( $urls ) === 0 ) {
			return;
		}

		$link_checker = new LinkChecker();

		foreach ( $urls as $url ) {
			$status_code = $link_checker->check( $url['url'] );
			$link_table->save_result( (int) $url['post_id'], $url['url'], $status_code );
		}

		// A full batch means more links may be waiting: queue the next job.
		if ( count( $urls ) === self::BATCH_SIZE ) {
			as_enqueue_async_action(
				'bls_check_batch',
				array(),
				'broken-link-scanner'
			);
		}
	}
}
