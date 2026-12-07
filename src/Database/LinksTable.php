<?php
/**
 * Create table for links.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Database;

/**
 * Custom table that stores every link found in posts and its last check result.
 */
class LinksTable {

	/**
	 * Creates or updates the links table with dbDelta.
	 *
	 * One row per URL per post: the same URL in two posts gives two rows.
	 *
	 * @return void
	 */
	public function create_table() {
		global $wpdb;

		$table_name      = $this->table_name();
		$charset_collate = $wpdb->get_charset_collate();

		$sql = "CREATE TABLE $table_name (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        post_id bigint(20) NOT NULL,
        url varchar(2048) NOT NULL,
        status_code smallint(6) NOT NULL DEFAULT 0,
        last_checked datetime,
        UNIQUE KEY post_url (post_id, url(191)),
        PRIMARY KEY  (id),
        KEY status_code (status_code)
        ) $charset_collate";

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta( $sql );
	}

	/**
	 * Inserts a link's check result, or updates it if the post already has this URL.
	 *
	 * Relies on the UNIQUE (post_id, url) key, so no separate "does it exist" query is needed.
	 *
	 * @param int    $post_id Post the link was found in.
	 * @param string $url     Absolute URL.
	 * @param int    $code    HTTP status code, 0 if unreachable.
	 * @return void
	 */
	public function save_result( int $post_id, string $url, int $code ) {
		global $wpdb;

		$time = current_time( 'mysql' );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table write; nothing to cache.
		$wpdb->query(
			$wpdb->prepare(
				'INSERT INTO %i ( post_id, url, status_code, last_checked ) VALUES ( %d, %s, %d, %s ) ON DUPLICATE KEY UPDATE status_code = %d, last_checked = %s',
				$this->table_name(),
				$post_id,
				$url,
				$code,
				$time,
				$code,
				$time
			)
		);
	}

	/**
	 * Saves a found link as unchecked.
	 *
	 * New link: inserted with last_checked NULL. Link already stored for this
	 * post: last_checked is reset to NULL so a new scan checks it again.
	 *
	 * @param int    $post_id Post the link was found in.
	 * @param string $url     Absolute URL.
	 * @return void
	 */
	public function add_link( int $post_id, string $url ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table write; nothing to cache.
		$wpdb->query(
			$wpdb->prepare(
				'INSERT INTO %i ( post_id, url ) VALUES ( %d, %s ) ON DUPLICATE KEY UPDATE last_checked = NULL',
				$this->table_name(),
				$post_id,
				$url
			)
		);
	}

	/**
	 * Returns links that have not been checked yet (last_checked NULL).
	 *
	 * @param int $limit Maximum rows to return.
	 * @return array[] Rows with post_id and url keys.
	 */
	public function get_unchecked_links( int $limit = 20 ): array {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table read; nothing to cache.
		return $wpdb->get_results(
			$wpdb->prepare(
				'SELECT post_id, url FROM %i WHERE last_checked IS NULL LIMIT %d',
				$this->table_name(),
				$limit
			),
			ARRAY_A
		);
	}

	/**
	 * Returns one post's links, each with a flag: live, broken or unchecked.
	 *
	 * @param int $post_id Post ID.
	 * @return array[] Rows with url, status_code, last_checked and flag keys.
	 */
	public function get_links_by_post_id( int $post_id ): array {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table read; nothing to cache.
		$result = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT url, status_code, last_checked FROM %i WHERE post_id = %d',
				$this->table_name(),
				$post_id
			),
			ARRAY_A
		);

		foreach ( $result as &$row ) {
			if ( null === $row['last_checked'] ) {
				$row['flag'] = 'unchecked';
			} elseif ( $this->check_status_code( (int) $row['status_code'] ) ) {
					$row['flag'] = 'live';
			} else {
				$row['flag'] = 'broken';
			}
		}
		unset( $row );

		return $result;
	}

	/**
	 * Returns one page of posts that have links, with total and broken counts.
	 *
	 * The broken count uses the same rule as check_status_code(): checked
	 * links outside 200-399. Unchecked links are never counted as broken.
	 *
	 * @param int $limit  Posts per page.
	 * @param int $offset Rows to skip.
	 * @return array[] Rows with post_id, post_title, total_links and broken_links keys.
	 */
	public function get_all_posts( int $limit = 20, int $offset = 0 ): array {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table read; nothing to cache.
		return $wpdb->get_results(
			$wpdb->prepare(
				"SELECT
					m.post_id,
					p.post_title,
					COUNT(*) AS total_links,
					COUNT(
					CASE WHEN m.last_checked IS NOT NULL 
					AND (m.status_code < 200 OR m.status_code >= 400) 
					THEN 1 END ) AS broken_links
				FROM %i m
				JOIN {$wpdb->posts} p ON m.post_id = p.ID
				WHERE
					p.post_status = 'publish'
					AND p.post_type IN ('post', 'page')
				GROUP BY
					p.ID
				ORDER BY
					broken_links DESC
				LIMIT %d OFFSET %d",
				$this->table_name(),
				$limit,
				$offset
			),
			ARRAY_A
		);
	}

	/**
	 * Counts published posts and pages that have at least one stored link.
	 *
	 * Used by the REST controller to work out the number of pages.
	 *
	 * @return int
	 */
	public function count_posts(): int {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Custom table read; nothing to cache.
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(DISTINCT m.post_id) AS no_of_posts 
				FROM %i m 
				JOIN %i p ON m.post_id = p.ID
				WHERE
					p.post_status = 'publish'
					AND p.post_type IN ('post', 'page')",
				$this->table_name(),
				$wpdb->posts
			)
		);
	}

	/**
	 * Full table name with the site's prefix.
	 *
	 * @return string
	 */
	public function table_name() {
		global $wpdb;
		return $wpdb->prefix . 'bls_links';
	}

	/**
	 * Whether a status code means the link works (200-399).
	 *
	 * Keep in sync with the broken_links condition in get_all_posts().
	 *
	 * @param int $code HTTP status code.
	 * @return bool
	 */
	private function check_status_code( int $code ): bool {
		return $code >= 200 && $code < 400;
	}
}
