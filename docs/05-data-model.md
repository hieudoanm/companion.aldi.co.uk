# 05 — Data Model

## Upstream snapshot model

`CataloguePage` stores an offset, limit, and complete decoded JSON payload.
`CatalogueSnapshot` stores all pages, flattened rows, canonical products,
source total count, sort key, and download timestamp.

Upstream `totalCount` is a row count, not guaranteed unique-product count.
Rows are canonicalized by SKU. Duplicate rows merge nested `categories`,
`assets`, and `badges`, while missing scalar values may be filled from later
rows.

## SQLite schema

| Table                | Purpose                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `metadata`           | schema version and sync metadata such as `last_synced_at`                                 |
| `ingestion_runs`     | endpoint, sort/page/concurrency settings, timing, status, source/downloaded/unique counts |
| `raw_pages`          | complete upstream JSON keyed by run and offset                                            |
| `products`           | scalar product fields, category summary, price fields, raw JSON, provenance run IDs       |
| `product_categories` | ordered category-path rows per SKU                                                        |
| `product_assets`     | ordered image/document asset templates and metadata per SKU                               |
| `product_badges`     | structured badge payloads per SKU                                                         |
| `product_fts`        | FTS5 index over SKU, name, brand, and category path                                       |

Important semantics:

- `products.sku` is the canonical unique key.
- `department` is the first category name, `category` the leaf/category-tail
  name, and `category_path` their slash-joined display path.
- Price integer fields are pence; display strings are preserved separately.
- `comparison` is the numeric unit-comparison value in pence when supplied by
  the upstream payload.
- `first_seen_run_id`, `last_seen_run_id`, and `updated_at` provide local
  provenance.
- Products absent from the latest successful sync are deleted from canonical
  tables; historical raw pages are not rewritten.

## Static export contract

`catalogue.json` is schema version `2` and contains:

```text
schema, generatedAt, fields, stats, departments, brands, categories, products
```

The `products` array uses this exact tuple order:

| Index | Field               | Type        | Meaning                            |
| ----- | ------------------- | ----------- | ---------------------------------- |
| 0     | `sku`               | string      | canonical SKU                      |
| 1     | `name`              | string      | display product name               |
| 2     | `brand`             | string      | brand or `Unbranded`               |
| 3     | `department`        | string      | first category/department          |
| 4     | `category`          | string      | leaf category                      |
| 5     | `categoryPath`      | string      | slash-joined category path         |
| 6     | `pricePence`        | number/null | relevant shelf price in pence      |
| 7     | `priceDisplay`      | string/null | upstream formatted price           |
| 8     | `comparisonDisplay` | string/null | upstream formatted unit price      |
| 9     | `currencyCode`      | string      | normally `GBP`                     |
| 10    | `imageUrl`          | string/null | width-500 remote product image URL |
| 11    | `productUrl`        | string      | public Aldi product URL            |
| 12    | `onSaleDate`        | string/null | upstream sale/date token           |
| 13    | `discontinued`      | boolean     | upstream discontinued flag         |
| 14    | `sellingSize`       | string/null | pack size such as `500 g` or `2 L` |
| 15    | `comparisonPence`   | number/null | numeric comparison value in pence  |

The TypeScript tuple type in `src/lib/catalogue.ts` and Python `FIELDS` list in
`static_export.py` must change together.

## Meal-deal derived models

The landing app derives, but does not persist:

- `MealDeal` — template ID, title, cuisine label, preparation/instruction
  copy, selected role items, total, remaining budget, coverage, suitability,
  and deterministic score.
- `UnitCost` — parsed pence per kg/litre/each from comparison or pack-size
  information where available.
- `StapleEntry`/`StapleSection` — ranked low-unit-cost ingredients grouped by
  carbohydrate, protein, produce, or flavour role.
- `ReadyMealValue` — pack grams and grams-per-pound for heat-and-eat items.
- `CuisineShelf` — keyword-matched international flavour ingredients and
  shortcuts.

These are presentation/analysis models. They add no nutritional or certified
dietary facts to the source data.
