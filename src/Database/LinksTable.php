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
	 * Full table name with the site's prefix.
	 *
	 * @return string
	 */
	public function table_name() {
		global $wpdb;
		return $wpdb->prefix . 'bls_links';
	}
}
