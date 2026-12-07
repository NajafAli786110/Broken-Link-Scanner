# Broken Link Scanner

A WordPress plugin that scans published posts and pages for links, checks each one in the background, and shows the broken ones on a React admin dashboard.

## Features

- Extracts every link from published posts and pages.
- Checks links in small batches with Action Scheduler, so large sites don't time out.
- Stores results in a custom table (`{prefix}bls_links`).
- Admin dashboard (React, `@wordpress/element`):
  - Stats for total posts, links and broken links
  - Posts table sorted by broken links, with pagination
  - Modal that lists each post's links as live, broken or unchecked
  - "Scan All Posts" button that won't start a second scan while one is running

## Link status rules

| Flag      | Rule                                   |
|-----------|----------------------------------------|
| live      | checked, status code 200–399           |
| broken    | checked, any other code (0 = unreachable) |
| unchecked | `last_checked` is NULL                 |

## REST API (`bls/v1`)

Every route requires the `manage_options` capability.

| Method | Route               | Returns                                   |
|--------|---------------------|-------------------------------------------|
| GET    | `/posts?page=&per_page=` | `{ posts, total_pages, no_of_posts }` (`per_page` 1–50, default 20) |
| GET    | `/posts/{id}/links` | `{ links }`, or 404 if the post doesn't exist |
| POST   | `/scan`             | `{ message, code }` where `code` is `started` or `already` |

## Development

```bash
composer install
npm install
npm run build        # or: npm run start (watch mode)
vendor/bin/phpcs     # WordPress coding standards
```

The dashboard script is loaded only if `build/main.asset.php` exists, so run the build before you test the admin page.

### Local Docker note

In a local Docker setup, WP-Cron's loopback request can fail (`cURL error 7`), so queued checks never run and the dashboard keeps saying "Scan is already in progress." Run the queue by hand:

```bash
wp action-scheduler run
```

## Requirements

- WordPress 6.2+ (uses `%i` identifiers in `$wpdb->prepare`)
- PHP 7.4+
