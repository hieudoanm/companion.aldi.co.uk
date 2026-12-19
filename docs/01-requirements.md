# 01 — Requirements

## Functional requirements

- **FR-1** Download the complete public product-search catalogue using
  deterministic `name_asc` pagination.
- **FR-2** Validate every upstream page for `data[]` and
  `meta.pagination.totalCount`; retry transient HTTP 429/5xx and network
  failures with bounded backoff.
- **FR-3** Deduplicate upstream rows by SKU, merging category, asset, and
  badge lists without losing first-seen scalar data.
- **FR-4** Persist products, prices, nested categories, assets, badges,
  complete raw pages, and ingestion-run metadata in SQLite.
- **FR-5** Maintain an FTS5 index over SKU, name, brand, and category path.
- **FR-6** Remove canonical products absent from the latest successful sync
  while retaining historical raw-page evidence.
- **FR-7** Provide CLI commands for `sync`, `summary`, `query`, and
  `export-static`.
- **FR-8** Export a compact schema-2 JSON catalogue consumed directly by the
  static landing application.
- **FR-9** Product explorer: text search, department/category/brand filters,
  price bounds, sorting, pagination, images, shelf prices, unit prices,
  external product links, and filtered CSV export.
- **FR-10** Meal-deal finder: assemble cuisine-inspired whole-pack baskets
  below a user-selected ceiling no higher than £2. A £2.00 ceiling means a
  maximum checkout total of £1.99.
- **FR-11** Meal-deal discovery: preparation instructions, ingredient roles,
  copyable shopping lists, heat-and-eat pack value, staple unit-cost rankings,
  and international flavour products under £1.
- **FR-12** Dietary controls must be explicit product-name exclusion modes and
  must display their non-certification limitation.
- **FR-13** Static routes: `/`, `/meal-deals/`, `/products/`, `/data/`,
  metadata routes, sitemap, robots, humans, and llms text.
- **FR-14** CI must run Python tests, landing typecheck/lint/unit tests, static
  build, and GitHub Pages deployment.

## Non-functional requirements

- **NFR-1** Static export only: no API routes, server runtime dependency,
  account system, or client-side catalogue network fetch.
- **NFR-2** Low-volume ingestion: bounded concurrency (default 4), bounded
  retries, deterministic pagination, and no high-frequency crawl behaviour.
- **NFR-3** Auditability: raw pages and ingestion-run counts survive
  normalization so export discrepancies can be investigated.
- **NFR-4** Data honesty: every user-visible price is snapshot data; copy must
  not imply live stock or live prices.
- **NFR-5** Monochrome interface: black/white neutral palette in light and
  dark themes; red only for errors. Product photographs may naturally contain
  colour because they are content.
- **NFR-6** Accessibility: semantic controls, visible focus states, labelled
  inputs, keyboard-operable controls, and no horizontal overflow at mobile
  widths.
- **NFR-7** Reproducibility: the committed `catalogue.json` is sufficient for
  CI and deployment without network access to Aldi.
- **NFR-8** Compact data transport: landing data uses ordered tuples rather
  than repeated object keys, with field order shared explicitly between Python
  and TypeScript.
