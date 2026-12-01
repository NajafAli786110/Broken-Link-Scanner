<?php
/**
 * Extract links from content.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Scanner;

use WP_HTML_Tag_Processor;

/**
 * Finds every checkable link inside a piece of post content.
 *
 * Only reads HTML: it does not touch the database or the network.
 */
class LinkExtractor {

	/**
	 * Returns the unique http/https URLs from the content's <a href> tags.
	 *
	 * Relative links ("/about") become full URLs with home_url().
	 * Anchors, mailto:, tel:, javascript: and empty hrefs are skipped.
	 *
	 * @param string $content Post content (HTML).
	 * @return string[] Unique absolute URLs, in the order found.
	 */
	public function extract( string $content ): array {
		$urls      = array();
		$processor = new WP_HTML_Tag_Processor( $content );

		while ( $processor->next_tag( 'a' ) ) {
			$url = $processor->get_attribute( 'href' );

			if ( ! is_string( $url ) || '' === $url ) {
				continue;
			}

			if ( str_starts_with( $url, '/' ) ) {
				$url = home_url( $url );
			}

			$scheme = strtolower( (string) wp_parse_url( $url, PHP_URL_SCHEME ) );
			if ( 'http' !== $scheme && 'https' !== $scheme ) {
				continue;
			}

			$urls[] = $url;
		}

		return array_values( array_unique( $urls ) );
	}
}
