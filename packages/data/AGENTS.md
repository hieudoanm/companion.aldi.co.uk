# AGENTS.md — packages/data

`aldi-data` Python/`uv` project: downloads Aldi UK's public product-search
catalogue, preserves upstream evidence, normalizes relational rows, maintains
SQLite FTS search, and exports the compact static payload consumed by
`packages/landing`.

## Structure

- `src/aldi_data/api.py` — upstream HTTP client, deterministic pagination,
  bounded concurrency, retries, response validation, and product normalization.
- `src/aldi_data/db.py` — SQLite schema, ingestion-run lifecycle, SKU merging,
  relational writes, stale-product removal, and FTS maintenance.
- `src/aldi_data/static_export.py` — schema-versioned compact JSON export for
  the landing application.
- `src/aldi_data/cli.py` — `aldi-data sync|summary|query|export-static`
  command-line interface.
- `tests/` — synthetic-payload pytest suite; no test may call Aldi's live API.
- `aldi-products.sqlite` — derived local database, intentionally gitignored.
- `README.md` — user-facing commands and data-contract summary.

## Commands

```bash
uv sync
make sync                 # live download + export landing JSON
make test                 # offline pytest suite
make summary              # inspect database counts and latest ingestion run
make query Q=milk         # query local SQLite
make export-static        # regenerate ../landing/src/data/catalogue.json
```

Direct CLI examples:

```bash
uv run aldi-data sync --export-static ../landing/src/data/catalogue.json
uv run aldi-data query chocolate --limit 10 --json
uv run aldi-data export-static ../landing/src/data/catalogue.json
```

## Data contract

- Upstream endpoint:
  `https://asl.api.aldi.co.uk/commerce/v3/product-search`.
- Pagination must remain deterministic (`sort=name_asc` by default), bounded,
  retrying, and limited to the upstream-supported page sizes. Do not add
  unbounded concurrency or credential requirements.
- `raw_pages` stores complete parsed upstream page payloads for provenance.
  Never treat normalized rows as a replacement for that evidence.
- `ingestion_runs` records timing, status, endpoint, sort, page size, source
  rows, downloaded rows, unique products, and errors.
- The upstream total is a row count, not a unique-product count. Merge duplicate
  SKUs while unioning categories, assets, and badges; prefer scalar values from
  the most complete/informative row according to the existing logic.
- `products` stores scalar searchable/pricing fields plus complete `price_json`
  and `raw_json` payloads. Nested data belongs in `product_categories`,
  `product_assets`, and `product_badges`.
- `product_fts` is an external-content-style FTS5 index over SKU, name, brand,
  and category path. Keep writes and deletes synchronized with `products`.
- Products absent from a successful latest sync are removed from canonical
  tables; prior raw pages remain as historical evidence.
- SQLite prices are integer pence. Do not store pounds as floats in canonical
  price columns.

## Static export contract

- The export schema is currently version 2. The compact tuple field order in
  `static_export.py` must remain byte-for-byte synchronized with the expansion
  order in `packages/landing/src/lib/catalogue.ts`.
- `catalogue.json` is committed because the landing site is a fully static
  export. Regenerate it through the CLI; never edit it manually.
- Grouped department/category/brand counts must be grouped in SQL explicitly
  and validated in tests; SQLite alias resolution has previously caused silent
  incorrect counts.
- Include selling sizes and comparison prices needed for unit-value and
  meal-deal analysis. Do not invent nutrition, ingredient, allergen, halal,
  kosher, vegetarian, or vegan metadata that the public feed does not provide.

## Conventions

- Python 3.12+ with `uv`; dependencies are exact-pinned in `pyproject.toml` and
  locked in `uv.lock`.
- Keep the package small and stdlib-first; `requests` is the runtime HTTP
  dependency and `pytest` is the test dependency.
- Tests must use synthetic payloads and run offline. Live API behavior belongs
  in manual sync validation, not unit tests.
- Preserve non-ASCII product text with `ensure_ascii=False` where JSON is
  emitted, and use compact deterministic JSON for stored upstream payloads.
- Do not commit `aldi-products.sqlite`, SQLite sidecar files, caches, virtual
  environments, or exported temporary databases.
- `make clean` deletes the derived local database and caches; do not run it
  unless that data loss is intended.

## Validation

- `uv run pytest -q` or `make test` passes.
- After changing sync/export logic, run `make sync` only when live network
  ingestion is appropriate, then verify `make summary` counts and representative
  UI counts in `packages/landing`.
- Any tuple-order or schema-version change requires synchronized landing tests,
  a regenerated `catalogue.json`, and an update to the relevant documents in
  `docs/`.
