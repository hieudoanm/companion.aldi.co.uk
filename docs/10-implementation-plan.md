# 10 — Implementation Plan

## Delivered phases

1. **Catalogue ingestion foundation**
   - public product-search client;
   - deterministic pagination;
   - bounded concurrency and retries;
   - response validation and duplicate-SKU canonicalization.

2. **SQLite canonical store**
   - normalized product rows;
   - relational categories/assets/badges;
   - raw-page preservation;
   - ingestion-run metadata;
   - FTS5 index;
   - stale-product cleanup and schema migration.

3. **Static landing foundation**
   - compact schema-1 catalogue export;
   - Next.js static product explorer;
   - search/filter/sort/pagination/CSV;
   - monochrome light/dark design system;
   - GitHub Pages deployment.

4. **Student meal-deal product**
   - schema-2 export with `sellingSize` and `comparisonPence`;
   - strict whole-pack budget engine;
   - seven cuisine-inspired meal templates;
   - name-only dietary exclusion modes;
   - preparation instructions and copyable shopping lists;
   - ready-meal, staple, and international-flavour value sections;
   - `/meal-deals/` route, navigation, sitemap, and homepage preview.

5. **Documentation and brand operations**
   - normative `docs/` specification;
   - canonical `assets/` branding pipeline;
   - synchronized landing favicon/logo/Open Graph assets.

## Controlled future candidates

Future work must preserve static export, low-volume ingestion, and data
honesty. Candidates include:

- price-history tables when enough independent snapshots exist;
- stronger unit normalization for mixed pack-size formats;
- additional meal templates driven by measured coverage rather than novelty;
- budget baskets for equipment-constrained cooking (microwave-only/no-cook);
- search synonyms for common international ingredient names;
- automated visual regression comparisons for screenshots;
- optional data snapshot timestamp display improvements.

## Explicitly deferred

- Real-time crawling or price alerts.
- User accounts, favourites sync, or server-side personalization.
- Nutritional scoring without a reliable licensed data source.
- Dietary certification claims without explicit upstream evidence.
- Store-level stock inference.
