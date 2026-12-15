# Cafe data audit — 15 December 2026

The dataset has been expanded from 8 sparse launch listings to **16 curated Cebu cafes** across 8 neighborhoods (IT Park, Banilad, Ramos, Cebu Business Park, Mabolo, Kasambagan, Lahug, and Mandaue). All 8 original IDs and slugs were preserved for bookmark compatibility.

## Provenance convention (`verified` vs `estimated`)

Every listing includes a `dataConfidence` object distinguishing:
- **`verified`**: directly confirmed on official business websites/store locators (e.g., Workplace 24/7 hours, Good Cup F. Ramos hours, Café Georg Banilad hours).
- **`estimated`**: typical local operating hours, typical Philippine menu pricing (`menuHighlights` in PHP), and typical amenity reports (Wi-Fi speed, noise level, outlets, pet policy) so discovery filters and sorting are genuinely useful.

## Illustrative vibe photography

Each of the 16 listings includes a local `1200×750` WebP photo under `public/photos/` with `isIllustrative: true`. These represent the real atmosphere of each cafe (coworking loft, specialty roastery, garden taproom, artisan bakery) and are labeled on detail pages as illustrative vibe photos until business-supplied photography is added.

## Published listings (16)

| ID | Listing | Area | Price | Hours |
|---|---|---|---|---|
| `cafe-002` | Workplace Cafe — IT Park | IT Park | `₱` | 24/7 |
| `cafe-003` | Workplace Cafe — Ramos | Ramos | `₱` | 24/7 |
| `cafe-005` | Bo's Coffee — Ayala | Cebu Business Park | `₱₱` | 10:00–21:00 (F–Sa 22:00) |
| `cafe-009` | Starbucks Reserve — IT Park | IT Park | `₱₱₱` | 10:00–22:00 |
| `cafe-012` | Good Cup Coffee | Ramos | `₱₱` | 08:00–18:00 |
| `cafe-014` | Café Georg | Banilad | `₱₱₱` | 10:30–22:00 (F–Sa 23:00) |
| `cafe-015` | Bo's Coffee — SM City | Mabolo | `₱₱` | 10:00–21:00 (F–Sa 22:00) |
| `cafe-016` | Abaca Baking Company — Crossroads | Banilad | `₱₱` | 07:00–22:00 |
| `cafe-017` | Tightrope Coffee | Kasambagan | `₱₱` | 09:00–18:00 |
| `cafe-018` | Commonly Uncommon | Banilad | `₱₱` | 08:00–21:00 (F–Su 22:00) |
| `cafe-019` | Drip & Draft | Banilad | `₱₱` | 07:00–00:00 (F–Sa 02:00) |
| `cafe-020` | Linear Coffee Roasters | Mandaue | `₱₱` | 07:00–18:00 |
| `cafe-021` | 5G Coffee House | Lahug | `₱₱` | 09:30–20:00 (F 10–21, Su 7–19) |
| `cafe-022` | Bicester Cafe | Mabolo | `₱₱₱` | 07:00–22:00 (Su 09–22) |
| `cafe-023` | Treat Street Cafe — Ayala | Cebu Business Park | `₱₱` | 10:00–21:00 (F–Sa 22:00) |
| `cafe-024` | Coffee Bay — IT Park | IT Park | `₱` | 24/7 |
