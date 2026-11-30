<?php
/**
 * Menu Registration Class.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Register;

use EngineWP\BrokenLinkScanner\Page\Link_Scanner;

/**
 * Adds the plugin's page to the admin menu.
 */
class Menu_Register {

	/**
	 * Registers the Broken Link Scanner menu page. Runs on admin_menu.
	 *
	 * @return void
	 */
	public function register_menu() {
		$scanner = new Link_Scanner();
		add_menu_page( 'Broken Link Scanner', 'Broken Link Scanner', 'manage_options', 'enginewp-broken-link-scanner', array( $scanner, 'render_page' ), 'dashicons-search', 8 );
	}
}
