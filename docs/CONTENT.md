# Maintaining cafe information

## Source & confidence requirements

All published entries in `src/data/cafes.json` must include:
- Unique `id` (`cafe-XXX`) and `slug`
- Official business or venue source URLs (`sources`) and `checkedAt` (`YYYY-MM-DD`)
- `dataConfidence` (`hours`, `amenities`, `prices` each marked `"verified"` or `"estimated"`)
- `goodFor` highlights (non-empty array of strings)
- `menuHighlights` (non-empty array of `{ name, pricePhp, category }`)
- Valid weekly `hours` in 24-hour `HH:mm` or `"24h"` (Asia/Manila)

Build validation (`scripts/validate-data.mjs`) runs automatically on `npm run build` and `npm test`.

## Photos

Host optimized `1200×750` `.webp` assets under `public/photos/` using root-relative paths. Every photo requires `src`, `alt`, `credit`, `license`, and `sourceUrl`. Set `isIllustrative: true` for editorial vibe photos that have not yet been replaced by owner-supplied photography.

## Checks after changes

Run `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm run test:e2e`.
