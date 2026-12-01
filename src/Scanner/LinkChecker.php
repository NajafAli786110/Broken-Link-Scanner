<?php
/**
 * Check whether a link is live or broken.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Scanner;

/**
 * Requests a URL and reports its HTTP status code.
 */
class LinkChecker {

	/**
	 * Returns the HTTP status code of a URL.
	 *
	 * Sends a HEAD request first because it skips the page body. Some servers
	 * reject HEAD with 403/405, so those are retried once with GET.
	 * Redirects are followed so the final page's code is returned.
	 *
	 * @param string $url Absolute URL to check.
	 * @return int Status code, or 0 when the server could not be reached.
	 */
	public function check( string $url ): int {
		$args = array(
			'timeout'     => 5,
			'redirection' => 3,
		);

		$response = wp_remote_head( $url, $args );

		if ( is_wp_error( $response ) ) {
			return 0;
		}

		$status_code = (int) wp_remote_retrieve_response_code( $response );

		if ( 405 === $status_code || 403 === $status_code ) {
			$response = wp_remote_get( $url, $args );

			if ( is_wp_error( $response ) ) {
				return 0;
			}

			$status_code = (int) wp_remote_retrieve_response_code( $response );
		}

		return $status_code;
	}
}
