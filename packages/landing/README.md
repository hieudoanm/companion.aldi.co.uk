# `@companion.aldi.co.uk/landing`

Static-export Next.js site for Aldi UK Companion — the product catalogue
explorer, strict sub-£2 student meal-deal finder, and SQLite data-pipeline
documentation.

Next.js 16 App Router, React 19, Tailwind CSS v4, daisyUI 5, TypeScript, and
Vitest. Production builds use `basePath`/`assetPrefix` `/companion.aldi.co.uk`
and deploy to GitHub Pages at
<https://hieudoanm.github.io/companion.aldi.co.uk/>.

## Commands

```bash
pnpm install
pnpm run dev               # development server on :3000
pnpm run build             # static export → out/
pnpm run lint
pnpm run typecheck
pnpm run test              # Vitest with enforced v8 coverage thresholds
pnpm run test:coverage     # explicit coverage run
pnpm run e2e:screenshots   # regenerate production screenshots from out/
```

## Routes

- `/` — landing page, catalogue statistics, pipeline overview, meal-deal
  preview, and embedded product explorer
- `/meal-deals/` — strict whole-pack checkout baskets under £2 for international
  students
- `/products/` — dedicated product search/filter/sort/pagination/CSV explorer
- `/data/` — SQLite schema, ingestion pipeline, local commands, and SQL examples
- `/sitemap.xml` — generated static sitemap

## Data flow

`packages/data` writes the committed compact export at
`src/data/catalogue.json`. The site expands those typed tuples in
`src/lib/catalogue.ts`; do not edit the JSON manually. There are no API routes,
server runtime dependencies, or client-side catalogue network requests.

## Conventions

The interface is strictly monochrome black/white with red reserved for errors,
uses `react-icons/pi` (`PiBarcodeBold` for the navigation mark), and keeps
meal-deal dietary language cautious: name-only exclusions are not allergen,
halal, kosher, vegetarian, vegan, or nutrition certifications.

See [AGENTS.md](./AGENTS.md) for implementation rules, validation expectations,
and shared-molecule guidance. Canonical brand sources live in the repository
root [`../../assets/`](../../assets/) directory; product/engineering
specifications live in [`../../docs/`](../../docs/).
