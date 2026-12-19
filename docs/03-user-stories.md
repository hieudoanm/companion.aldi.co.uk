# 03 — User Stories

- **As an international student**, I want meal baskets that genuinely fit
  under £2 at checkout. _Acceptance:_ a £2 ceiling returns only baskets whose
  complete-pack total is £1.99 or less; exact £2 totals never qualify.
- **As a student with limited equipment**, I want preparation guidance.
  _Acceptance:_ every basket shows a concise method and equipment/time label
  such as hob or microwave preparation.
- **As a student avoiding certain ingredients**, I want cautious filtering.
  _Acceptance:_ dietary modes exclude obvious product-name words and the UI
  states that this is not allergen, halal, kosher, vegetarian, or vegan
  certification.
- **As a shopper**, I want to find products by name, brand, SKU, or category.
  _Acceptance:_ multi-token search matches the combined product haystack and
  relevant results rank before incidental matches.
- **As a price-conscious shopper**, I want meaningful comparison data.
  _Acceptance:_ cards show shelf price, pack size when available, comparison
  price when available, and direct Aldi links.
- **As a data user**, I want the filtered rows in a portable format.
  _Acceptance:_ CSV export downloads the active filtered result set with the
  documented column order.
- **As a developer**, I want an auditable local catalogue. _Acceptance:_
  `pnpm data:sync` creates SQLite rows for normalized products plus raw pages
  and ingestion-run metadata.
- **As a maintainer**, I want deploys independent of Aldi availability.
  _Acceptance:_ CI builds from committed `catalogue.json` and never calls the
  upstream endpoint.
- **As a mobile user**, I want all routes reachable. _Acceptance:_ the mobile
  navigation row exposes Meal deals, Products, and Data pipeline without
  horizontal overflow.
- **As a visitor**, I want uncertainty disclosed. _Acceptance:_ snapshot,
  unofficial-status, price-change, and dietary caveats are visible in
  user-facing copy.
