# 02 — Features

| Feature                   | Component                                      | Description                                                                      |
| ------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------- |
| Catalogue ingestion       | `packages/data/src/aldi_data/api.py`           | Deterministic public-endpoint pagination, retries, validation, SKU deduplication |
| SQLite persistence        | `packages/data/src/aldi_data/db.py`            | Normalized products plus relational categories/assets/badges/raw pages/FTS       |
| CLI                       | `packages/data/src/aldi_data/cli.py`           | `sync`, `summary`, `query`, `export-static`                                      |
| Static catalogue export   | `packages/data/src/aldi_data/static_export.py` | Compact schema-2 JSON payload for the landing app                                |
| Product explorer          | `components/catalogue/ProductExplorer.tsx`     | Search, filters, sorting, pagination, cards, external links, CSV download        |
| Meal-deal engine          | `src/lib/meal-deals.ts`                        | Deterministic strict-budget whole-pack basket generation and rankings            |
| Meal-deal explorer        | `components/catalogue/MealDealsExplorer.tsx`   | Budget/style/diet controls, shopping-list copying, value shelves                 |
| Data-pipeline explanation | `src/app/data/page.tsx`                        | User-facing schema and ingestion documentation                                   |
| Monochrome design system  | `src/app/globals.css` + molecules              | Black/white daisyUI themes, red error tokens, Pi iconography                     |
| Metadata and discovery    | `layout.tsx`, `sitemap.ts`, `public/`          | Open Graph, favicon, robots, humans, llms, sitemap                               |
| Static screenshot capture | `e2e/screenshots.mjs`                          | Production-base-path Playwright screenshots of static routes                     |
| Branding pipeline         | `assets/`                                      | Canonical SVGs, generated PNGs, landing synchronization scripts                  |

## Feature boundaries

- Product cards link out to Aldi rather than recreating a checkout.
- CSV export represents exactly the currently filtered browser rows.
- Meal baskets are starting points for inexpensive cooking, not meal plans or
  nutritional advice.
- International flavour shelves are keyword/category discovery aids, not
  claims of cultural authenticity.
