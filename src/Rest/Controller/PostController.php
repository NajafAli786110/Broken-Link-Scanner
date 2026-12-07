<?php
/**
 * Controller for the REST API endpoints related to posts.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Rest\Controller;

use EngineWP\BrokenLinkScanner\Database\LinksTable;
use EngineWP\BrokenLinkScanner\Scanner\WpPostsReader;

/**
 * Callbacks for the bls/v1 routes.
 *
 * Only reads request params and shapes responses; all SQL lives in LinksTable.
 */
class PostController {

	/**
	 * Handles the GET request for retrieving posts.
	 *
	 * @param WP_REST_Request $request The REST request object.
	 * @return WP_REST_Response The REST response object containing the posts data.
	 */
	public function get_posts( $request ) {
		$page = (int) $request->get_param( 'page' );

		$per_page = (int) $request->get_param( 'per_page' );
		$offset   = $page < 2 ? 0 : ( $page - 1 ) * $per_page;

		$link_table = new LinksTable();

		$posts      = $link_table->get_all_posts( $per_page, $offset );
		$no_of_post = $link_table->count_posts();

		$total_pages = ceil( $no_of_post / $per_page );
		return $this->rest_response(
			array(
				'posts'       => $posts,
				'total_pages' => (int) $total_pages,
				'no_of_posts' => $no_of_post,
			),
			200
		);
	}

	/**
	 * Handles the GET request for retrieving links of a specific post.
	 *
	 * @param WP_REST_Request $request The REST request object.
	 * @return WP_REST_Response The REST response object containing the links data.
	 */
	public function get_post_links( $request ) {
		$id   = $request->get_param( 'id' );
		$post = get_post( $id );

		if ( ! $post ) {
			return $this->rest_response(
				array(
					'message' => 'Post not found.',
				),
				404
			);

		}

		$link_table = new LinksTable();
		$links      = $link_table->get_links_by_post_id( $id );

		return $this->rest_response(
			array(
				'links' => $links,
			),
			200
		);
	}

	/**
	 * Handles the POST request for scan.
	 *
	 * Does nothing if a check job is already queued, so a second click
	 * cannot reset links mid-scan.
	 *
	 * @return WP_REST_Response Message saying whether a scan started.
	 */
	public function scan() {
		if ( as_has_scheduled_action( 'bls_check_batch' ) ) {
			return $this->rest_response(
				array(
					'message' => 'Scan is already in progress.',
					'code'    => 'already',
				),
				200
			);
		}

		$wp_post_reader = new WpPostsReader();
		$wp_post_reader->reader();

		return $this->rest_response(
			array(
				'message' => 'Scan has been initiated.',
				'code'    => 'started',
			),
			200
		);
	}

	/**
	 * Wraps data in a REST response.
	 *
	 * @param array $data   Response body.
	 * @param int   $status HTTP status code.
	 * @return WP_REST_Response
	 */
	private function rest_response( array $data, $status = 200 ) {
		return new \WP_REST_Response( $data, $status );
	}
}
