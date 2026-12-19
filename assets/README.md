# assets/

Canonical branding and demo media for Aldi UK Companion.

## Layout

```text
assets/
├── branding/
│   ├── svg/           # canonical sources (logo, favicon, square, og)
│   └── png/           # generated output — never edit
├── demo/
│   ├── svg/           # demo.svg (SMIL terminal), terminal.svg (static frame)
│   └── png/           # generated output — never edit
├── svg-to-png.sh      # svg/* -> png/* via rsvg-convert
└── sync-assets.sh     # branding -> packages/landing/public/
```

## Regenerating

```bash
./assets/svg-to-png.sh   # requires rsvg-convert (brew install librsvg)
./assets/sync-assets.sh  # copies SVGs, renders og/logo PNGs and favicon.ico
```

`sync-assets.sh` uses ImageMagick (`magick`) when available to render the
multi-size favicon.

## Content rules

- The project is unofficial. Do not use Aldi's logo, wordmark, trade dress, or
  brand colours.
- Palette is monochrome only (`#000000`, white, and neutral greys). Red is
  reserved for actual error states and is not part of the brand assets.
- The barcode-scan glyph derives from Phosphor's `PiBarcodeBold` SVG path,
  matching the `react-icons/pi` navigation mark. Phosphor Icons are MIT licensed:
  <https://github.com/phosphor-icons/core>.
- `og.svg` is 1200×630. `logo.svg` is a 420×420 rounded mark; `square.svg` is
  the high-resolution 1024×1024 source variant.
- Terminal demo copy must reflect real repository commands and the static
  production base path. Keep it monochrome.
