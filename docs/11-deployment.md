# 11 — Deployment

## Environments

- **Local development:** `pnpm dev`; no production base path.
- **Production static export:** `pnpm build`; `basePath` and `assetPrefix` are
  `/companion.aldi.co.uk`.
- **Hosted site:** <https://hieudoanm.github.io/companion.aldi.co.uk/>

## CI pipeline

`.github/workflows/ci.yaml` runs on pushes and pull requests to `master`:

1. Python quality: install with `uv sync --locked`, run pytest.
2. Landing build: install with pnpm, typecheck, lint, unit-test, build static
   export, upload the `packages/landing/out` Pages artifact.
3. Landing deploy: on `master` pushes only, deploy the artifact to GitHub
   Pages.

The workflow has read-only content permissions by default. Only the deploy job
receives `pages: write` and `id-token: write`.

## GitHub Pages configuration

The repository Pages source is GitHub Actions. Deployment is atomic through
`actions/deploy-pages`; no generated files are committed to a `gh-pages`
branch.

## Data refresh deployment

Refreshing catalogue data is a content deployment:

```bash
pnpm data:sync
pnpm data:test
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Review the diff in `packages/landing/src/data/catalogue.json`, verify counts
and representative products, commit the regenerated export, and push. CI does
not call Aldi; it deploys the committed snapshot.

## Rollback

- Site/content rollback: revert the offending commit and push; Pages redeploys
  the previous static export.
- Data rollback: restore the prior committed `catalogue.json`. SQLite is local
  derived state and can be regenerated or rebuilt from raw pages if available.
- CI rollback: because deployment is static and atomic, no database migration
  rollback is required for the public site.

## Release posture

There are currently no versioned binary releases. The public deliverables are
the source repository, reproducible data pipeline, and rolling GitHub Pages
site.
