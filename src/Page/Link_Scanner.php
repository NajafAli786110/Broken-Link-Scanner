<?php
/**
 * Page specific to show links on which has errors.
 *
 * @package EngineWP\BrokenLinkScanner
 */

namespace EngineWP\BrokenLinkScanner\Page;

/**
 * Admin screen that lists broken links. The React dashboard will mount here later.
 */
class Link_Scanner {

	/**
	 * Prints the admin page.
	 *
	 * @return void
	 */
	public function render_page() {
		?>


		<div class="wrap">
			<h1>Broken Link Scanner</h1>
			<p>Monitor broken links across your website.</p>

			<div id="inner-wrapper"></div>
		</div>


		<?php
	}
}
