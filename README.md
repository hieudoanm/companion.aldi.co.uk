# Aldi UK Companion

[![CI](https://github.com/hieudoanm/companion.aldi.co.uk/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/companion.aldi.co.uk/actions/workflows/ci.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)

**Aldi UK Companion** is an unofficial open-data product catalogue explorer. A Python/`uv` pipeline downloads Aldi UK's public product-search catalogue into SQLite, and a static Next.js application turns the exported data into a fast black-and-white product and price browser.

**Live site:** <https://hieudoanm.github.io/companion.aldi.co.uk/>

## Screenshots

![Terminal demo](assets/demo/png/terminal.png)

| | |
| --- | --- |
| ![Meal deals](packages/landing/screenshots/01-meal-deals.png) | ![Products](packages/landing/screenshots/02-products.png) |
| ![Data explorer](packages/landing/screenshots/03-data.png) |  |


## Features

- **Complete catalogue ingestion** — deterministic pagination through the public product-search endpoint with bounded concurrency, retries, and schema validation.
- **SQLite canonical store** — one row per unique SKU plus relational category, asset, badge, raw-page, ingestion-run, and FTS5 tables.
- **Auditable by design** — every upstream JSON page is preserved as a complete parsed payload and every synchronization records row/product counts and timing.
- **Static product explorer** — search 4,000+ products locally in the browser; no backend, API route, database runtime, account, or client-side network fetch.
- **Student meal deals** — generate strict sub-£2 whole-pack meal baskets across cuisine-inspired templates, copy shopping lists, compare heat-and-eat pack value, and surface unit-price staples.
- **Useful filters** — query text, department, leaf category, brand, price bounds, sorting, pagination, product images, shelf prices, and unit prices.
- **CSV export** — download exactly the currently filtered catalogue rows.
- **Monochrome interface** — black/white light and dark themes, with red reserved for errors.

## Repository structure

```text
companion.aldi.co.uk/
├── packages/
│   ├── data/                    # Python + uv ingestion pipeline → SQLite
│   │   ├── src/aldi_data/       # API client, database writer, CLI, static export
│   │   └── tests/               # synthetic-payload pytest suite
│   └── landing/                 # Next.js 16 static-export application
│       ├── src/app/             # /, /meal-deals/, /products/, /data/, metadata routes
│       ├── src/components/      # shared molecules + catalogue explorer
│       ├── src/data/            # committed SQLite-derived catalogue.json
│       └── src/lib/             # product filtering, CSV, meal-deal engine, tests
├── docs/                        # normative product + engineering specification
├── assets/                      # canonical monochrome branding/demo SVGs + generators
├── .github/workflows/ci.yaml    # Python tests, landing quality, Pages deployment
├── pnpm-workspace.yaml          # JavaScript workspace
└── turbo.json                   # landing task orchestration
```

## Requirements

- Node.js 26.15.0 and pnpm 12.30.1
- `uv` for the Python package
- Network access to `asl.api.aldi.co.uk` only when refreshing the data

## Quick start

Install JavaScript dependencies and run the landing application:

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

Run the Python tests and inspect the current SQLite snapshot:

```bash
pnpm data:test
pnpm data:summary
```

Refresh the live catalogue and regenerate the static JSON consumed by the site:

```bash
pnpm data:sync
```

The generated database is `packages/data/aldi-products.sqlite` and is intentionally gitignored. The compact static export is committed at `packages/landing/src/data/catalogue.json` so the landing site remains reproducible and deployable without hitting Aldi during CI.

## Data pipeline

Direct usage from `packages/data`:

```bash
uv sync
make sync                  # download all products + export landing JSON
make test                  # pytest
make summary               # database counts and price statistics
make query Q=chocolate     # search the SQLite catalogue
```

Principal SQLite tables:

| Table                | Purpose                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `products`           | Scalar product, price, merchandising, category-summary, raw JSON, and price JSON columns |
| `product_categories` | Ordered department/category relationships                                                |
| `product_assets`     | Image/document asset templates, dimensions, MIME types, and ordering                     |
| `product_badges`     | Structured badge payloads                                                                |
| `raw_pages`          | Complete upstream JSON responses keyed by ingestion run and offset                       |
| `ingestion_runs`     | Sync timing, endpoint, status, source rows, downloaded rows, and unique products         |
| `product_fts`        | FTS5 index over SKU, name, brand, and category path                                      |

The upstream total is a row count rather than a unique-product count. The pipeline deduplicates by SKU while unioning nested categories, assets, and badges.

## Student meal-deal methodology

The `/meal-deals/` route uses the committed catalogue snapshot to assemble baskets across cuisine-inspired templates such as South Asian-inspired curry bowls, Mexican-inspired bean wraps, East Asian-inspired noodle stir-fries, Italian-inspired pasta pots, Mediterranean-inspired couscous pittas, British comfort food, and breakfast oats.

The engine is deliberately conservative:

- A £2.00 ceiling means the whole-pack checkout total must be **strictly below** £2.00; an exact £2.00 basket does not qualify.
- Totals are checkout prices for complete packs, not estimated per-serving costs. Rice, oats, eggs, bread, and similar staples may stretch across multiple meals after the initial purchase.
- Carb/protein/produce/flavour coverage is a practical basket heuristic, not a nutritional assessment. The public feed contains no calories, protein grams, ingredients, allergen matrix, halal/kosher status, or certified vegetarian/vegan flags.
- Dietary modes are name-only exclusions (for example, no obvious pork words or plant-leaning names). They are useful for discovery but never certification; users must inspect physical packaging.
- Cuisine labels mean “inspired by” keyword-matched ingredients and flavour shortcuts, not claims of cultural authenticity.

The page also ranks heat-and-eat foods by pack grams per pound, surfaces low-unit-cost staple ingredients, lists international flavour products under £1, and provides copyable shopping lists.

## Documentation and assets

The normative product and engineering specification lives in [`docs/`](docs/README.md), covering requirements, architecture, data contracts, UI/UX, testing, deployment, and operations.

Canonical monochrome branding and terminal-demo sources live in [`assets/`](assets/README.md). Regenerate derived files with:

```bash
./assets/svg-to-png.sh
./assets/sync-assets.sh
```

The brand mark uses the same Phosphor `PiBarcodeBold` lineage as the application's `react-icons/pi` navigation mark. It is not an Aldi logo and does not use Aldi trade dress.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm data:test
```

`pnpm build` produces the static site in `packages/landing/out/` for GitHub Pages.

## Data and attribution

This project is unofficial and is not affiliated with, endorsed by, or sponsored by Aldi. Product names, images, prices, and catalogue data remain the property of Aldi. Prices and availability can change; always confirm current information at <https://www.aldi.co.uk/>.

The upstream endpoint is production infrastructure. The pipeline uses deterministic pagination, a small concurrency limit, local caching, and is intended for personal/low-volume use rather than continuous high-frequency crawling.
