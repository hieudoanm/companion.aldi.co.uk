# 04 — Architecture

## System shape

```text
Aldi public product-search endpoint
        │ deterministic pages, bounded concurrency, retries
        ▼
packages/data/src/aldi_data/api.py
        │ CatalogueSnapshot { pages, rows, canonical products }
        ▼
packages/data/src/aldi_data/db.py
        │ normalized SQLite + raw pages + ingestion runs + FTS5
        ▼
packages/data/src/aldi_data/static_export.py
        │ compact schema-2 tuple JSON
        ▼
packages/landing/src/data/catalogue.json  (committed build input)
        │
        ├─► src/lib/catalogue.ts ─► ProductExplorer (/ and /products)
        │
        └─► src/lib/meal-deals.ts ─► MealDealsExplorer (/meal-deals)
```

## Package boundaries

| Package            | Responsibility                                                                    |
| ------------------ | --------------------------------------------------------------------------------- |
| `packages/data`    | Network client, snapshot canonicalization, SQLite schema/writes, CLI, exporter    |
| `packages/landing` | Static rendering, client-side filtering, meal-deal logic, design system, metadata |

The data package must not import landing code. The landing package must not
read SQLite or call Aldi at runtime; it consumes only the committed export.

## Data-package modules

- `api.py` — endpoint contract, page validation, retry policy, concurrent
  download, duplicate-row merging.
- `db.py` — schema creation/migration, product normalization, snapshot writes,
  stale-product deletion, FTS maintenance, ingestion metadata.
- `static_export.py` — compact tuple ordering, image/product URL generation,
  grouped counts, export statistics.
- `cli.py` — operator-facing commands and error boundaries.

## Landing modules

- `src/lib/catalogue.ts` — tuple expansion, formatting, filtering, sorting,
  pagination, CSV serialization.
- `src/lib/meal-deals.ts` — deterministic template matching, budget
  enforcement, dietary exclusions, unit-cost parsing, staple and ready-meal
  rankings.
- `src/components/catalogue/` — interactive client components.
- `src/app/` — static routes and metadata.
- `src/components/molecules/` — shared layout/navigation primitives adapted to
  the monochrome Pi-icon system.

## Key decisions

- **SQLite is canonical locally; JSON is canonical for deployment.** SQLite
  preserves audit detail that would be wasteful in the browser, while the
  compact export keeps the static application deployable without a backend.
- **Tuple export over object export.** Repetition of 16 keys across thousands
  of products would materially enlarge the payload. The tuple field order is
  therefore a strict contract documented in `05-data-model.md`.
- **Deterministic recommendation logic.** Meal templates and tie-breaking are
  pure functions of the snapshot. There is no randomness, personalization,
  remote recommendation service, or opaque scoring.
- **Static-first rendering.** All interactive behaviour happens client-side
  after static HTML delivery; no serverless or edge runtime is required.
- **Remote product images only.** Aldi product photographs are linked as
  content images; catalogue data is bundled locally. UI chrome remains local
  and monochrome.
