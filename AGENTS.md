# AGENTS.md — Aldi UK Companion

Unofficial Aldi UK product and price companion. Python/`uv` owns ingestion and
SQLite storage; Next.js 16, Tailwind CSS v4, and daisyUI 5 own the static
product explorer.

## Structure

- `packages/data/` — Python package `aldi-data`; public API client, SQLite
  writer, CLI, static JSON exporter, and pytest suite.
- `packages/landing/` — pnpm package `@companion.aldi.co.uk/landing`; static
  Next.js export deployed under `/companion.aldi.co.uk` on GitHub Pages.
- `packages/landing/src/data/catalogue.json` — committed compact export derived
  from SQLite. Regenerate it with `make -C packages/data sync` or
  `uv run aldi-data export-static ../landing/src/data/catalogue.json` from
  `packages/data`.
- `packages/data/aldi-products.sqlite` — derived canonical database; do not
  commit it.

## Commands

From the repository root:

```bash
pnpm install
pnpm dev            # landing dev server
pnpm build          # turbo build → packages/landing/out/
pnpm typecheck
pnpm lint
pnpm test
pnpm data:test      # pytest in packages/data
pnpm data:summary   # SQLite summary
pnpm data:sync      # live network ingestion + static JSON export
```

From `packages/data`:

```bash
uv sync
make sync
make test
make summary
make query Q=milk
```

## Conventions

- **Static export only.** Keep `output: 'export'` in
  `packages/landing/next.config.ts`; no server features, API routes, or client
  network fetching. Product data comes from the committed JSON export.
- **Production base path** is `/companion.aldi.co.uk`; development uses no
  base path. Raw asset URLs must account for this when they are not handled by
  Next.js metadata or `next/link`.
- **Monochrome design.** Use black/white neutral UI colors only; red is
  reserved for errors. Do not introduce Aldi blue/orange or other accent hues.
  Product photographs may naturally contain color because they are content.
- **Iconography** uses `react-icons/pi`; the navigation mark is
  `PiBarcodeBold`, passed through `Navbar`'s `mark` prop.
- **Shared molecules.** `CTA`, `Features`, `Footer`, `Hero`, `SectionHead`, and
  `ThemeToggle` follow the neighbouring landing-package conventions. `Navbar`
  and `Terminal` deliberately diverge here to support the Pi icon mark, mobile
  navigation row, and monochrome/red-error syntax palette requested for this
  product.
- **Data honesty.** Do not claim live prices or availability. The site presents
  a generated snapshot; always label it as unofficial and snapshot-based.
- **Meal-deal honesty.** `/meal-deals/` uses strict whole-pack checkout totals
  (a £2 ceiling means under £2), not per-serving estimates. Dietary controls are
  product-name exclusions only; never imply certified halal, kosher, vegan,
  vegetarian, allergen, or nutrition information because the public feed does
  not provide it.
- **Low-volume ingestion.** Keep bounded concurrency, retries, deterministic
  pagination, raw-page preservation, and deduplication by SKU. Do not turn the
  pipeline into a high-frequency crawler.
- Arrow functions for JS/TS function declarations, `FC` for components, and
  `@/*` path aliases in the landing package.

## Validation

- `pnpm data:test` passes.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` pass.
- `pnpm build` emits static routes for `/`, `/meal-deals/`, `/products/`,
  `/data/`, and `/sitemap.xml` under `packages/landing/out/`.
- If `catalogue.json` changes, verify product counts, department counts, brand
  counts, and price statistics in the UI; SQLite aliases can otherwise cause
  incorrect grouped export counts.
