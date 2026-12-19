# `@companion.aldi.co.uk/data`

Python/`uv` data pipeline for the public Aldi UK product catalogue. It downloads every product-search result page, preserves the raw API payloads, deduplicates products by SKU, normalizes relational rows, and writes everything to SQLite.

## Commands

```bash
uv sync
make sync                 # download all products + export landing JSON
make test                 # unit tests
make summary              # database counts, latest run, price statistics
make query Q=milk         # search the SQLite catalogue
```

Direct CLI usage:

```bash
uv run aldi-data sync
uv run aldi-data summary
uv run aldi-data query chocolate --limit 10
uv run aldi-data export-static ../landing/src/data/catalogue.json
```

The default database is `packages/data/aldi-products.sqlite`. It is derived data and intentionally gitignored.

## Data contract

- Upstream endpoint: `https://asl.api.aldi.co.uk/commerce/v3/product-search`
- Pagination is deterministic (`sort=name_asc`) with at most 60 rows/page and bounded concurrency (default 4).
- `raw_pages` stores every complete upstream JSON response for auditability.
- `products` stores scalar searchable fields plus `price_json` and `raw_json`.
- `product_categories`, `product_assets`, and `product_badges` preserve nested product data relationally.
- `product_fts` is an FTS5 index over SKU, name, brand, and category path.
- Products absent from the latest successful sync are removed from the canonical tables; their raw upstream evidence remains in prior `raw_pages` entries.
- `ingestion_runs` records source row count, downloaded row count, unique product count, timing, and status.

The upstream total is a row count, not necessarily a unique-product count: some products appear in multiple category/merchandising rows. The pipeline merges duplicates by SKU while unioning categories, assets, and badges.

## Static landing export

`export-static` writes a compact JSON array representation to `packages/landing/src/data/catalogue.json`. This keeps the Next.js site statically exportable: no server, API route, database runtime, or client-side network fetch is required.

## Validation

```bash
uv run pytest -q
```

Tests use synthetic payloads and do not hit Aldi's API.
