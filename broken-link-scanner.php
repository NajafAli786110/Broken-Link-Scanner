<?php
/**
 * Plugin Name:       Broken Link Scanner
 * Description:       Checks your WordPress site and finds broken links while you focus on other important tasks.
 * Version:           0.1.0
 * Author:            Engine WP
 * Text Domain: broken-link-scanner
 *
 * @package EngineWP\BrokenLinkScanner
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

	const BROKEN_LINKS_DB_VERSION = '0.1.0';
	define( 'BROKEN_LINK_SCANNER_MAIN', __FILE__ );

	require_once __DIR__ . '/vendor/autoload.php';
	require_once __DIR__ . '/vendor/woocommerce/action-scheduler/action-scheduler.php';

use EngineWP\BrokenLinkScanner\Register\Menu_Register;
use EngineWP\BrokenLinkScanner\Database\LinksTable;
use EngineWP\BrokenLinkScanner\Background\ScanWorker;
use EngineWP\BrokenLinkScanner\Rest\RegisterRoutes;

$menu_register = new Menu_Register();
$links_table   = new LinksTable();

add_action( 'admin_menu', array( $menu_register, 'register_menu' ) );


register_activation_hook( BROKEN_LINK_SCANNER_MAIN, array( $links_table, 'create_table' ) );

add_action(
	'plugins_loaded',
	function () use ( $links_table ) {
		if ( BROKEN_LINKS_DB_VERSION !== get_option( 'broken_links_db_version' ) ) {
			$links_table->create_table();
			update_option( 'broken_links_db_version', BROKEN_LINKS_DB_VERSION );
		}
	}
);

$batch_scanner = new ScanWorker();
add_action(
	'bls_check_batch',
	array( $batch_scanner, 'process_batch' )
);

$register_rest_api = new RegisterRoutes();
add_action(
	'rest_api_init',
	array( $register_rest_api, 'register_routes' )
);

$js_asset_file = __DIR__ . '/build/main.asset.php';

if ( file_exists( $js_asset_file ) ) {
	$js_build_details = require $js_asset_file;

	add_action(
		'toplevel_page_enginewp-broken-link-scanner',
		function () use ( $js_build_details ) {
			wp_enqueue_script( 'bls-main-script', plugin_dir_url( BROKEN_LINK_SCANNER_MAIN ) . 'build/main.js', $js_build_details['dependencies'], $js_build_details['version'], true );
			wp_enqueue_style( 'bls-main-style', plugin_dir_url( BROKEN_LINK_SCANNER_MAIN ) . 'build/style-main.css', array(), $js_build_details['version'] );
		}
	);
}
