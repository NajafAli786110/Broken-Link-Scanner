<?php
/**
 * Plugin Name:       Broken Link Scanner
 * Description:       Checks your WordPress site and finds broken links while you focus on other important tasks.
 * Version:           0.1.0
 * Author:            Engine WP
 */

if ( ! defined( ABSPATH ) ) {
    exit();
}

require_once( __DIR__ . '/vendor/autoload.php' );