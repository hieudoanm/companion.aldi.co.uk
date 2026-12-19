import type { Metadata, NextPage } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import {
  PiArrowRight,
  PiBarcode,
  PiDatabase,
  PiFileCsv,
  PiForkKnife,
  PiLightning,
  PiMagnifyingGlass,
  PiShieldCheck,
  PiShoppingCart,
  PiTag,
} from 'react-icons/pi';
import ProductExplorer from '@/components/catalogue/ProductExplorer';
import CTA from '@/components/molecules/CTA';
import Features from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import SectionHead from '@/components/molecules/SectionHead';
import Terminal from '@/components/molecules/Terminal';
import {
  catalogue,
  catalogueDate,
  formatInteger,
  formatPence,
  products,
} from '@/lib/catalogue';
import { buildMealDeals } from '@/lib/meal-deals';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const GITHUB = 'https://github.com/hieudoanm/companion.aldi.co.uk';

const FEATURES = [
  {
    icon: PiDatabase,
    title: 'SQLite as the source of truth',
    body: 'Every upstream page is preserved in raw_pages, while products, categories, assets, badges, and prices are normalized into relational tables.',
  },
  {
    icon: PiMagnifyingGlass,
    title: 'Fast local querying',
    body: 'Search product names, brands, categories, and SKUs entirely in the browser after the static catalogue payload loads.',
  },
  {
    icon: PiTag,
    title: 'Prices and unit pricing',
    body: 'Shelf prices are stored in pence with display strings, comparison prices, former prices, currency fields, and full raw product JSON retained.',
  },
  {
    icon: PiFileCsv,
    title: 'Filtered CSV export',
    body: 'Narrow the catalogue by price, brand, department, or category, then download exactly those rows as a spreadsheet-friendly CSV.',
  },
  {
    icon: PiLightning,
    title: 'Static by design',
    body: 'The Next.js site prerenders to plain HTML/CSS/JS. There is no application server, API route, database runtime, or client network dependency.',
  },
  {
    icon: PiShieldCheck,
    title: 'Auditable ingestion',
    body: 'Each sync records an ingestion run, raw response payloads, source row counts, unique product counts, and completion time.',
  },
];

const priceRange = () => {
  const { minPence, maxPence } = catalogue.stats.price;
  return minPence === null || maxPence === null
    ? '—'
    : `${formatPence(minPence)}–${formatPence(maxPence)}`;
};

const topDepartments = catalogue.departments.slice(0, 6);
const featuredProducts = products
  .filter((product) => product.department === 'SpecialBuys')
  .slice(0, 3);
const studentDeals = buildMealDeals(products).slice(0, 3);

const CataloguePreview: FC = () => (
  <div className="border-base-300 bg-base-100 mx-auto w-full max-w-md rounded-2xl border shadow-xl">
    <div className="border-base-300 flex items-center justify-between border-b px-5 py-4">
      <div>
        <p className="text-base-content m-0 font-bold">Catalogue snapshot</p>
        <p className="text-base-content/50 m-0 mt-0.5 text-xs">
          Synced {catalogueDate(catalogue.generatedAt)}
        </p>
      </div>
      <span className="badge badge-primary badge-lg">
        {formatInteger(catalogue.stats.products)} products
      </span>
    </div>

    <div className="space-y-3 px-5 py-5">
      {topDepartments.map((department) => (
        <div key={department.name}>
          <div className="mb-1 flex items-center justify-between gap-4 text-xs">
            <span className="text-base-content/70 font-semibold">
              {department.name}
            </span>
            <span className="text-base-content/50 tabular-nums">
              {formatInteger(department.count)}
            </span>
          </div>
          <div className="bg-base-200 h-1.5 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full"
              style={{
                width: `${Math.max((department.count / topDepartments[0].count) * 100, 3)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>

    <div className="border-base-300 border-t px-5 py-4">
      <p className="text-base-content/50 m-0 mb-3 text-xs font-bold tracking-wide uppercase">
        Latest Specialbuys
      </p>
      <div className="space-y-3">
        {featuredProducts.map((product) => (
          <a
            key={product.sku}
            href={product.productUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3">
            <span className="bg-base-200 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg">
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote catalogue asset already sized by Aldi's image service
                <img
                  src={product.imageUrl}
                  alt=""
                  className="h-full w-full object-contain p-1"
                  loading="lazy"
                />
              ) : (
                <PiShoppingCart className="text-base-content/35 h-5 w-5" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-base-content group-hover:text-primary block truncate text-sm font-semibold">
                {product.name}
              </span>
              <span className="text-base-content/50 text-xs">
                {product.category}
              </span>
            </span>
            <span className="text-base-content text-sm font-bold tabular-nums">
              {product.priceDisplay}
            </span>
          </a>
        ))}
      </div>
    </div>
  </div>
);

const StepCard: FC<{
  step: { title: string; body: string; snippet: string };
  index: number;
}> = ({ step, index }) => (
  <article className="card border-base-300 bg-base-100 rounded-2xl border p-6">
    <span className="text-accent mb-2 block font-mono text-sm font-semibold">
      {String(index + 1).padStart(2, '0')}
    </span>
    <h3 className="text-base-content m-0 mb-2 text-lg font-bold">
      {step.title}
    </h3>
    <p className="text-base-content/60 text-sm">{step.body}</p>
    <code className="border-base-300 bg-base-200 text-base-content/60 mt-4 block overflow-x-auto rounded-lg border px-3 py-2 font-mono text-xs">
      {step.snippet}
    </code>
  </article>
);

const STEPS = [
  {
    title: 'Page through the public catalogue',
    body: 'The Python client requests deterministic name-sorted pages from Aldi’s public product-search endpoint with bounded concurrency, retries, and schema validation.',
    snippet: 'GET /commerce/v3/product-search?sort=name_asc&limit=60',
  },
  {
    title: 'Persist raw and relational data',
    body: 'Every JSON page is stored as a complete parsed payload, while products are deduplicated by SKU and expanded into queryable category, asset, badge, price, and FTS tables.',
    snippet: 'uv run aldi-data sync → aldi-products.sqlite',
  },
  {
    title: 'Prerender a static explorer',
    body: 'A compact SQLite export is committed as JSON and bundled into the Next.js static site, making product search instant without a backend.',
    snippet: 'catalogue.json → next build → out/',
  },
];

const HomePage: NextPage = () => (
  <main>
    <Hero
      title="Every Aldi UK product and price, queryable locally."
      description="An unofficial open-data companion that downloads Aldi UK's public product catalogue into SQLite, then turns it into a fast static product and price explorer."
      primary={{ label: 'Explore products', href: '#products' }}
      secondary={{ label: 'View on GitHub', href: GITHUB, external: true }}
      stats={[
        {
          value: formatInteger(catalogue.stats.products),
          label: 'unique products',
        },
        { value: formatInteger(catalogue.stats.brands), label: 'brands' },
        { value: priceRange(), label: 'price range' },
      ]}>
      <CataloguePreview />
    </Hero>

    <Features
      title="A complete local catalogue workflow"
      description="Python and uv own ingestion; SQLite owns the canonical dataset; Next.js, Tailwind CSS, and daisyUI present it as a static companion."
      features={FEATURES}
    />

    <section className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="bg-primary/10 text-primary mb-4 flex h-11 w-11 items-center justify-center rounded-xl">
              <PiForkKnife className="h-6 w-6" />
            </div>
            <h2 className="text-base-content m-0 text-3xl font-bold tracking-tight">
              Meal baskets for students, strictly under £2
            </h2>
            <p className="text-base-content/60 mt-3">
              Cuisine-inspired combinations built from the catalogue snapshot:
              practical carbs, proteins, produce, and flavour shortcuts with
              whole-pack checkout totals.
            </p>
          </div>
          <Link href="/meal-deals/" className="btn btn-primary">
            Find meal deals
            <PiArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {studentDeals.map((deal) => (
            <Link
              key={deal.id}
              href="/meal-deals/#meal-finder"
              className="card border-base-300 bg-base-100 group rounded-2xl border p-6 transition-shadow hover:shadow-lg">
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="badge badge-outline">{deal.cuisine}</span>
                <span className="badge badge-outline">
                  {deal.coverage}/{deal.possibleCoverage} roles
                </span>
              </div>
              <h3 className="text-base-content group-hover:text-primary m-0 text-xl font-bold tracking-tight">
                {deal.title}
              </h3>
              <p className="text-base-content/55 mt-2 line-clamp-2 text-sm">
                {deal.items.map((item) => item.product.name).join(' + ')}
              </p>
              <div className="mt-6 flex items-end justify-between gap-3">
                <div>
                  <p className="text-base-content m-0 text-3xl font-black tabular-nums">
                    {formatPence(deal.totalPence)}
                  </p>
                  <p className="text-base-content/50 m-0 mt-1 text-xs">
                    {formatPence(deal.remainingPence)} below a £2 ceiling
                  </p>
                </div>
                <PiArrowRight className="text-base-content/35 group-hover:text-primary h-5 w-5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    <section className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="How the pipeline works"
          description="Three reproducible stages separate network access, canonical storage, and presentation."
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <StepCard key={step.title} step={step} index={index} />
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          <Terminal
            lines={[
              '$ cd packages/data',
              '$ uv sync',
              '$ make sync',
              `synced ${formatInteger(catalogue.stats.products)} unique products into aldi-products.sqlite`,
              `exported ${formatInteger(catalogue.stats.products)} products to ../landing/src/data/catalogue.json`,
              '$ uv run aldi-data query milk --limit 3',
              '£0.55  Banana Extra Thick Milkshake  [COWBELLE]',
            ]}
          />
        </div>
      </div>
    </section>

    <ProductExplorer />

    <section className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="card border-base-300 bg-base-100 rounded-2xl border p-8 text-center md:p-10">
          <div className="bg-primary/10 text-primary mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <PiBarcode className="h-7 w-7" />
          </div>
          <h2 className="text-base-content m-0 text-3xl font-bold tracking-tight">
            Need the relational data instead?
          </h2>
          <p className="text-base-content/60 mx-auto mt-3 max-w-2xl">
            The data package exposes the same catalogue through SQLite tables,
            an FTS5 index, a command-line query interface, ingestion history,
            and raw upstream JSON pages.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/data/" className="btn btn-primary">
              Inspect the data pipeline
              <PiArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`${GITHUB}/tree/master/packages/data`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost">
              Open packages/data
            </a>
          </div>
        </div>
      </div>
    </section>

    <CTA
      title="Static front end. SQLite underneath. No backend required."
      description="Explore the implementation or adapt the pipeline for your own catalogue analysis."
      primary={{ label: 'View the repository', href: GITHUB, external: true }}
      secondary={{ label: 'Browse products', href: '/products/' }}
    />
  </main>
);

export default HomePage;
