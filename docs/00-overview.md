# 00 — Overview

Product vision and scope for Aldi UK Companion.

- **What it is:** an unofficial open-data companion for Aldi UK's public
  product-search catalogue. A Python/`uv` pipeline downloads the catalogue
  into SQLite, and a static Next.js application exposes product search,
  filtering, pricing, CSV export, and student meal-deal discovery.
- **Why it exists:** the public website is optimized for shopping rather than
  bulk comparison. A local canonical dataset makes price, category, brand, and
  pack-size analysis reproducible; the static explorer makes that analysis
  useful without requiring users to run Python.
- **Primary users:**
  - international students trying to assemble filling, coherent meals under
    a strict cash ceiling;
  - price-conscious shoppers comparing whole-pack and unit prices;
  - developers/data users who want an auditable SQLite snapshot rather than a
    scrape-and-discard script.
- **Surfaces:**
  - `packages/data` — Python package and `aldi-data` CLI;
  - `packages/data/aldi-products.sqlite` — derived canonical database
    (gitignored);
  - `packages/landing` — static Next.js application deployed to GitHub Pages;
  - `/meal-deals/` — strict sub-£2 basket builder and budget-food discovery;
  - `/products/` — dedicated catalogue explorer;
  - `/data/` — public explanation of the ingestion and database design.
- **Scope boundary:** unofficial, snapshot-based, read-only catalogue
  analysis. No account features, basket synchronization, stock promises,
  online ordering, store inventory, nutritional advice, or certified dietary
  filtering.

## Current snapshot shape

The committed reference snapshot contains approximately 4,040 unique products,
351 brands, and 18 departments, with prices spanning £0.09–£69.99. These
values are generated from `catalogue.json` at build time and must not become a
hard-coded product contract.

## Non-goals

- Continuous crawling or real-time price monitoring.
- Reimplementing Aldi's ecommerce or account functionality.
- Claiming live availability or exact local-store stock.
- Inferring calories, protein, ingredients, allergens, halal/kosher status, or
  vegetarian/vegan certification absent from the public feed.
- Using Aldi branding or colour identity in a way that implies affiliation.
