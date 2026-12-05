<?php
/**
 * Register Routes for the React Dashboard.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Rest;

use EngineWP\BrokenLinkScanner\Rest\Controller\PostController;

/**
 * Registering Route Class.
 */
class RegisterRoutes {

	/**
	 * Register the routes for the plugin.
	 *
	 * @return void
	 */
	public function register_routes() {
		$post_controller = new PostController();

		register_rest_route(
			'bls/v1',
			'/posts',
			array(
				'methods'             => 'GET',
				'permission_callback' => array( $this, 'is_admin' ),
				'callback'            => array( $post_controller, 'get_posts' ),
				'args'                => array(
					'page'     => array(
						'required' => false,
						'default'  => 1,
						'type'     => 'integer',
						'minimum'  => 1,
					),
					'per_page' => array(
						'required' => false,
						'default'  => 20,
						'type'     => 'integer',
						'minimum'  => 1,
						'maximum'  => 50,
					),
				),
			)
		);

		register_rest_route(
			'bls/v1',
			'/posts/(?P<id>\d+)/links',
			array(
				'methods'             => 'GET',
				'permission_callback' => array( $this, 'is_admin' ),
				'callback'            => array( $post_controller, 'get_post_links' ),
				'args'                => array(
					'id' => array(
						'required' => true,
						'type'     => 'integer',
					),
				),
			)
		);

		register_rest_route(
			'bls/v1',
			'/scan',
			array(
				'methods'             => 'POST',
				'permission_callback' => array( $this, 'is_admin' ),
				'callback'            => array( $post_controller, 'scan' ),
			)
		);
	}

	/**
	 * Checks if the current user has admin privileges.
	 *
	 * @return bool True if the user has admin privileges, false otherwise.
	 */
	public function is_admin() {
		return current_user_can( 'manage_options' );
	}
}
