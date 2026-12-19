# 12 — Operations

## Routine operations

### Refresh the catalogue

```bash
pnpm data:sync
pnpm data:summary
pnpm data:test
```

Then run the normal landing validation and inspect representative UI counts.
Do not sync at high frequency; the upstream endpoint is production retail
infrastructure.

### Query a local product

```bash
pnpm data:summary
make -C packages/data query Q=milk
```

### Regenerate branding

```bash
./assets/svg-to-png.sh
./assets/sync-assets.sh
```

`rsvg-convert` is required; ImageMagick `magick` is needed for multi-size
`favicon.ico` generation.

## Failure handling

| Symptom                          | Operational response                                                                    |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| HTTP 429/5xx during sync         | Let bounded retries run; if persistent, stop and retry later. Do not raise concurrency. |
| Missing `totalCount`/`data`      | Treat as upstream schema drift; update parser/tests before trusting output.             |
| Lower row count than advertised  | Preserve raw pages, compare offsets, deduplicate by SKU, and report counts honestly.    |
| Product disappears               | Canonical tables remove it on a successful sync; historical raw pages remain.           |
| Export grouped counts look wrong | Inspect SQL aliases/grouping and verify against SQLite before publishing.               |
| Meal basket disappears           | Usually a price/pack/category change; regeneration is expected, not a UI bug.           |
| Pages deploy 404                 | Confirm repository Pages is enabled with build type `workflow`.                         |
| Product image missing            | Keep fallback UI; do not hotfix by copying Aldi images into the repository.             |

## Data governance

- `packages/data/aldi-products.sqlite` is derived local state and remains
  gitignored.
- `packages/landing/src/data/catalogue.json` is the committed deployment
  snapshot.
- Never edit `catalogue.json` manually; regenerate it through the exporter.
- Preserve raw pages. They are the audit trail when upstream rows duplicate,
  disappear, or shift categories.
- Do not commit credentials; the pipeline requires none.

## Privacy and security

- The public site has no account, form submission, analytics, telemetry, or
  server-side user data path.
- Theme choice is stored only in browser `localStorage`.
- The pipeline uses a descriptive user agent and does not bypass access
  controls.
- Dependencies are lockfile-controlled. Do not weaken security or release-age
  policy to resolve CI failures.

## Legal and attribution posture

The project is unofficial and is not affiliated with, endorsed by, or
sponsored by Aldi. Product names, images, prices, and catalogue data remain
the property of their respective owners. The interface must not use Aldi's
brand colours or logo in a way that implies official status. Always link users
back to Aldi for final price and availability confirmation.

## Maintenance cadence

- Refresh data only when a new snapshot is needed.
- Re-run the full validation gate after dependency updates.
- Keep docs synchronized when tuple order, schema version, routes, meal-deal
  rules, or deployment behaviour change.
- Treat dietary/nutritional copy changes as high-risk product-copy changes:
  prefer weaker, clearer language over overclaiming.
