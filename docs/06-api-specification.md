# 06 — API Specification

Aldi UK Companion owns no server API. Its contracts are the upstream endpoint,
the `aldi-data` CLI, the static JSON export, and internal browser functions.

## Upstream endpoint

```text
GET https://asl.api.aldi.co.uk/commerce/v3/product-search
```

Query parameters used by the pipeline:

| Parameter     | Value                             |
| ------------- | --------------------------------- |
| `currency`    | `GBP`                             |
| `serviceType` | `walk-in`                         |
| `limit`       | one of 12, 16, 24, 30, 32, 48, 60 |
| `offset`      | zero-based row offset             |
| `sort`        | `name_asc` by default             |

Expected response shape:

```json
{
  "meta": { "pagination": { "totalCount": 4077 } },
  "data": []
}
```

A page is invalid if `data` is not a list or `totalCount` is absent. HTTP 429
and 5xx responses are retried; other non-200 responses fail the sync.

## CLI contract

```bash
aldi-data sync [--page-size 60] [--concurrency 4] [--sort name_asc] \
  [--export-static ../landing/src/data/catalogue.json]
aldi-data summary
aldi-data query TERM [--limit 20] [--json]
aldi-data export-static OUTPUT
```

Global `--db` selects the SQLite path; the default is
`packages/data/aldi-products.sqlite`.

Successful `sync` prints source-row, downloaded-row, unique-product, and run
information. `query --json` emits objects containing SKU, name, brand,
category path, price, comparison, and public URL.

## Static JSON contract

The landing application imports `src/data/catalogue.json` at build time. The
payload must conform to schema `2` as defined in `05-data-model.md`. Changing
field order is a breaking API change and requires synchronized updates to:

1. `packages/data/src/aldi_data/static_export.py`
2. `packages/landing/src/lib/catalogue.ts`
3. static export tests in `packages/data/tests/test_db.py`
4. regeneration of `packages/landing/src/data/catalogue.json`

## Browser data contracts

`filterCatalogue` accepts optional query, department, category, brand,
minimum/maximum price, and sort key. Sort keys are:

```text
relevance | name_asc | name_desc | price_asc | price_desc | newest
```

`productsToCsv` emits this exact column order:

```text
sku,name,brand,department,category,categoryPath,pricePence,priceDisplay,
comparisonDisplay,currencyCode,productUrl,sellingSize
```

`buildMealDeals` accepts the catalogue product array, a pence budget capped
at 200, dietary mode, cuisine filter, and meal sort. It returns deterministic
baskets whose totals are strictly below the chosen budget.

## External links

Product URLs use:

```text
https://www.aldi.co.uk/product/{urlSlugText}-{sku}
```

When the slug is absent, the SKU-only form is used. The site never mutates or
proxies Aldi product pages.
