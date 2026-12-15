# CebuCafe Finder

A curated, responsive guide to cafes around Cebu. Built with React 19, Vite 8, React Router 8, Tailwind CSS 4, and Leaflet.

## Run locally

Requires Node.js 22.12+ (validated with Node 24) and npm.

```sh
npm ci
npm run dev
```

The development server prints its URL. No account, database, or paid API key is required.

## Features

- Search by cafe, neighborhood, address, and tags; combine amenity filters.
- Open-now filtering using published weekly schedules in Asia/Manila, including overnight hours.
- Alphabetical, price, and nearest-location sorting.
- Grid, list, and interactive map views with mobile map results.
- Shareable search URLs and browser back/forward restoration.
- Device-local favorites synchronized across views and tabs, with an in-memory fallback when storage is blocked.
- Cafe detail pages, published hours, official links, directions, share/copy fallback, and a gallery ready for licensed photos.
- Source links and checked dates; explicitly unknown prices and amenities.
- Static public HTML and metadata, sitemap, robots file, and custom 404 generated at build time.

## Verify

```sh
npm run lint
npm test
npm run build
npm run test:e2e
```

Browser tests default to installed Google Chrome. If Chrome is unavailable, install Playwright Chromium and set its channel:

```sh
npx playwright install chromium
```

PowerShell:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chromium'
npm run test:e2e
```

POSIX:

```sh
PLAYWRIGHT_CHANNEL=chromium npm run test:e2e
```

Tests cover search navigation, URL state, filters, views, map failure, favorites across tabs, geolocation, sharing, invalid routes, keyboard access, and 360/768/1440px layouts. Unit tests cover hours, filtering, sorting, distances, malformed storage, sharing, and data validation. Browser test artifacts appear in ignored `test-results/` and `playwright-report/` folders.

## Build and deploy

```sh
npm run build
npm run preview
```

Set `SITE_URL` to your final public origin (for example, `https://your-project.pages.dev`) before a release build. Use a local `.env.local` file based on `.env.example`, or your hosting environment settings. Do not include a path. This variable contains only the public URL, never a secret.

Without `SITE_URL`, local builds work but deliberately disable indexing and use localhost canonical links. Cloudflare Pages builds fail with a clear message if `SITE_URL` is missing.

Cloudflare Pages settings:

- Build command: `npm run build`
- Output directory: `dist`
- Node: 24
- Environment variable: `SITE_URL=https://your-real-domain`

Existing SPA fallback redirects remain in `public/_redirects`. Public cafe pages also have generated HTML so their content and metadata can be read before JavaScript runs. Images and maps load with the interactive app. Runtime React replaces the static fallback; this is static generation with client rendering, not a live server.

After publishing, smoke-test a direct cafe URL, an unknown URL, sharing previews, map loading, favorites, and geolocation over HTTPS. Confirm canonical URLs, robots, and sitemap use the real origin. Hosting deployment was not performed as part of this implementation.

## Content maintenance

Published data: `src/data/cafes.json`. Read [the content guide](docs/CONTENT.md) before editing. Every build validates the dataset. See [the September 2026 source audit](docs/DATA_AUDIT.md) for corrections and withheld listings.

The launch dataset contains eight sourced listings. No licensed business photography was supplied or established, so cards explicitly say “Photo coming soon.” Existing unsupported prices, discounts, noise ratings, and pet rules have been removed rather than presented as facts.

There is no live places API, user account system, review system, or submission backend. Favorites stay on the current device. Location is requested explicitly and never written into URLs or storage. OpenStreetMap receives tile requests only when a map is displayed.
