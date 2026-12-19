# 09 — Testing Strategy

## Python tests

`packages/data/tests` uses synthetic payloads and never calls Aldi.

Coverage expectations:

- duplicate SKU merging and scalar backfill;
- product normalization and category-path derivation;
- SQLite writes for products, categories, assets, raw pages, and FTS rows;
- stale-product removal across syncs;
- replacement of the legacy contentless FTS table;
- schema-2 static export tuple order, URL/image generation, grouped counts,
  and price statistics.

Run with:

```bash
pnpm data:test
```

## TypeScript unit tests

`packages/landing/src/lib` tests cover:

- tuple expansion and filtering;
- token search and sorting;
- pagination clamping;
- CSV escaping/column order;
- strict meal-budget enforcement;
- deterministic meal generation and duplicate avoidance;
- dietary name exclusions;
- unit-cost parsing and heat-and-eat value ranking.

Route, server-rendering, and client-interaction tests additionally cover:

- static rendering for `/`, `/meal-deals/`, `/products/`, `/data/`, layout,
  loading, error, global-error, not-found, and sitemap output;
- shared molecule variants, terminal tokenization, grouped navigation, and
  theme persistence;
- product filtering empty/reset states, pagination, sorting, price bounds, and
  CSV download wiring;
- meal-basket budget validation, empty states, cuisine/dietary/sort controls,
  and clipboard plus textarea-fallback shopping-list copying.

Vitest uses v8 coverage with enforced minimum thresholds of 80% for statements,
branches, functions, and lines. The normal `pnpm test` command runs coverage so
CI cannot regress below the threshold silently.

Run with:

```bash
pnpm test
```

## Static validation

```bash
pnpm typecheck
pnpm lint
pnpm build
```

The production build must emit static entries for `/`, `/meal-deals/`,
`/products/`, `/data/`, and `/sitemap.xml` with `/companion.aldi.co.uk` asset
paths.

## Browser smoke testing

After `pnpm build`, use the static server/Playwright workflow to verify:

- initial basket count and representative basket totals;
- cuisine, budget, dietary, and sort controls;
- invalid over-£2 budget error state;
- shopping-list copy feedback;
- product explorer filtering and CSV controls;
- correct production links;
- mobile navigation and absence of horizontal overflow;
- browser console errors;
- sitemap entries.

`packages/landing/e2e/screenshots.mjs` captures production-base-path desktop
screenshots into `packages/landing/screenshots/`.

## Acceptance gate

A change is ready when Python tests, typecheck, lint, unit tests, and static
build pass. Data-export changes additionally require validating representative
counts in the generated UI because grouped-count SQL mistakes can otherwise be
silent.
