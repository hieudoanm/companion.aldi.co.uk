# AGENTS.md — assets

Rules for working in `assets/`.

## Structure

- `branding/svg/*.svg` — canonical logo/favicon/square/Open Graph sources.
- `branding/png/` — generated output; never edit PNGs directly.
- `demo/svg/demo.svg` — animated terminal demo using SMIL `<animate>`.
- `demo/svg/terminal.svg` — static final terminal frame.
- `demo/png/` — generated output; never edit PNGs directly.
- `svg-to-png.sh`, `sync-assets.sh` — regeneration scripts.

## Commands

```bash
./assets/svg-to-png.sh   # regenerate PNGs (requires rsvg-convert)
./assets/sync-assets.sh  # sync branding into packages/landing/public/
```

## Conventions

- SVGs are the sources of truth. After editing an SVG, run `svg-to-png.sh`;
  run `sync-assets.sh` whenever the landing page consumes the asset.
- The logo/favicon glyph must come from the Phosphor `PiBarcodeBold` path used
  by `react-icons/pi`, not a hand-drawn barcode and not Aldi's logo. Keep the
  Phosphor attribution comment in brand SVGs.
- Keep the palette monochrome. Do not introduce Aldi blue/orange or other
  accent hues. Red is reserved for actual error UI, not branding.
- Terminal/demo text must match real commands and routes: `pnpm data:sync`,
  `pnpm build`, `/meal-deals/`, `/products/`, `/data/`, and production base
  path `/companion.aldi.co.uk`.
- `og.svg` is 1200×630; `logo.svg` is 420×420; `square.svg` is 1024×1024.

## Validation

Regenerated PNGs are committed alongside the SVG change, and landing assets
are synchronized after `sync-assets.sh`.
