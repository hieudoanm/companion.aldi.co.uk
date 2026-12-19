# Aldi UK Companion — Product Specification

Product strategy · Functional requirements · Architecture · Data model ·
Delivery and operations

> This directory is the normative product and engineering specification for
> Aldi UK Companion. The root [`README.md`](../README.md) is the quick-start
> entry point; when implementation detail conflicts, the numbered documents
> here govern.

## Normative documents

| #   | Document                                                 | Governs                                                        |
| --- | -------------------------------------------------------- | -------------------------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision, users, and scope                               |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional and non-functional requirements                     |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour and feature ownership                   |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios                            |
| 04  | [`04-architecture.md`](04-architecture.md)               | Package boundaries and catalogue data flow                     |
| 05  | [`05-data-model.md`](05-data-model.md)                   | SQLite schema, static export contract, and meal-deal models    |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Upstream endpoint, CLI, export, and browser contracts          |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Routes, interaction patterns, accessibility, and visual system |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy                     |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, smoke tests, and acceptance criteria    |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Delivered phases and controlled future work                    |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, GitHub Pages, data refresh, and rollback                   |
| 12  | [`12-operations.md`](12-operations.md)                   | Operating procedures, failure handling, privacy, and upkeep    |

## Product vision

Aldi UK Companion turns Aldi UK's public product-search catalogue into an
auditable local dataset and a fast static explorer. Python/`uv` owns ingestion
and SQLite storage; the browser application owns search, filtering, price
comparison, CSV export, and strict sub-£2 student meal baskets.

The product is deliberately transparent: users can inspect the database,
regenerate the committed static export, understand how each meal basket was
assembled, and follow every product back to Aldi. It does not pretend that a
snapshot is live availability, and it does not infer dietary or nutritional
certifications that the public data does not contain.

## Product principles

1. **Auditability before convenience** — preserve raw upstream pages and
   ingestion metadata even when normalized tables are sufficient for display.
2. **Static by default** — the public site must remain a static export with no
   backend, runtime database, account system, or client-side catalogue fetch.
3. **Honest affordability** — meal-deal totals are complete-pack checkout
   totals, never divided-down serving estimates.
4. **Cautious interpretation** — keyword and category matching are discovery
   heuristics, not nutritional, allergen, halal, kosher, vegetarian, or vegan
   certification.
5. **Low-volume use of upstream infrastructure** — deterministic pagination,
   bounded concurrency, and no high-frequency crawling.
6. **Monochrome clarity** — black/white interface themes with red reserved for
   errors.
