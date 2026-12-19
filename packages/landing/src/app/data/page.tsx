import type { Metadata, NextPage } from 'next';
import type { FC } from 'react';
import {
  PiArrowCounterClockwise,
  PiBracketsCurly,
  PiDatabase,
  PiFileCsv,
  PiMagnifyingGlass,
  PiTable,
} from 'react-icons/pi';
import Features from '@/components/molecules/Features';
import SectionHead from '@/components/molecules/SectionHead';
import Terminal from '@/components/molecules/Terminal';
import {
  catalogue,
  catalogueDate,
  formatInteger,
  formatPence,
} from '@/lib/catalogue';

export const metadata: Metadata = {
  title: 'Data pipeline',
  description:
    'How the Aldi UK public catalogue is downloaded, normalized, indexed, and stored in SQLite.',
  alternates: { canonical: '/data/' },
};

const PIPELINE_FEATURES = [
  {
    icon: PiArrowCounterClockwise,
    title: 'Resumable reproducible syncs',
    body: 'Each execution creates a timestamped ingestion run and stores page size, sort order, source row count, downloaded row count, and unique product count.',
  },
  {
    icon: PiBracketsCurly,
    title: 'Raw JSON preserved',
    body: 'All upstream pages are written as complete parsed JSON payloads to raw_pages, while every product also keeps its complete raw_json and price_json payloads.',
  },
  {
    icon: PiTable,
    title: 'Relational nested data',
    body: 'Categories, image assets, and badges are expanded into child tables with positions, making the catalogue usable from ordinary SQL.',
  },
  {
    icon: PiMagnifyingGlass,
    title: 'FTS5 search index',
    body: 'SKU, product name, brand, and category path are indexed in product_fts for fast local full-text queries.',
  },
  {
    icon: PiDatabase,
    title: 'SQLite portability',
    body: 'The catalogue is a single file that can be inspected with the sqlite3 CLI, Python, Datasette, DuckDB, or any SQLite-compatible tool.',
  },
  {
    icon: PiFileCsv,
    title: 'Static and spreadsheet outputs',
    body: 'The pipeline emits the compact JSON used by this site, while the browser can export any filtered product selection as CSV.',
  },
];

const TABLES = [
  {
    name: 'products',
    description:
      'One row per unique SKU with scalar product, price, merchandising, and category-summary columns.',
    key: 'sku',
  },
  {
    name: 'product_categories',
    description:
      'Ordered category rows linking each SKU to department and leaf-category paths.',
    key: 'sku + category_name + position',
  },
  {
    name: 'product_assets',
    description:
      'Image and document asset templates, dimensions, MIME types, asset types, and ordering.',
    key: 'sku + position + url',
  },
  {
    name: 'product_badges',
    description: 'Structured badge payloads associated with each product.',
    key: 'sku + position + badge_json',
  },
  {
    name: 'raw_pages',
    description:
      'Complete upstream JSON responses keyed by ingestion run and page offset.',
    key: 'run_id + page_offset',
  },
  {
    name: 'ingestion_runs',
    description:
      'Audit log for sync time, status, endpoint, sort, page size, and row/product counts.',
    key: 'id',
  },
  {
    name: 'product_fts',
    description:
      'FTS5 external-content index over SKU, name, brand, and category path.',
    key: 'FTS index',
  },
];

const TableCard: FC<{ table: (typeof TABLES)[number] }> = ({ table }) => (
  <article className="card border-base-300 bg-base-100 rounded-2xl border p-5">
    <h3 className="text-primary m-0 font-mono text-base font-bold">
      {table.name}
    </h3>
    <p className="text-base-content/60 mt-2 mb-0 text-sm">
      {table.description}
    </p>
    <p className="text-base-content/45 mt-4 mb-0 font-mono text-xs">
      {table.key}
    </p>
  </article>
);

const DataPage: NextPage = () => (
  <main>
    <section className="pt-20 pb-14">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="max-w-3xl">
          <p className="text-primary m-0 font-mono text-sm font-bold">
            packages/data
          </p>
          <h1 className="text-base-content mt-3 mb-0 text-4xl font-bold tracking-tight md:text-5xl">
            Public catalogue in, queryable SQLite out.
          </h1>
          <p className="text-base-content/60 mt-5 text-xl">
            A Python/uv pipeline downloads Aldi UK&apos;s public product-search
            pages, deduplicates products by SKU, preserves the upstream
            evidence, and writes a relational SQLite database.
          </p>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          <div className="card border-base-300 bg-base-100 border p-5">
            <dt className="text-base-content/50 text-sm">Products</dt>
            <dd className="text-base-content m-0 mt-1 text-2xl font-bold tabular-nums">
              {formatInteger(catalogue.stats.products)}
            </dd>
          </div>
          <div className="card border-base-300 bg-base-100 border p-5">
            <dt className="text-base-content/50 text-sm">Departments</dt>
            <dd className="text-base-content m-0 mt-1 text-2xl font-bold tabular-nums">
              {formatInteger(catalogue.stats.departments)}
            </dd>
          </div>
          <div className="card border-base-300 bg-base-100 border p-5">
            <dt className="text-base-content/50 text-sm">Brands</dt>
            <dd className="text-base-content m-0 mt-1 text-2xl font-bold tabular-nums">
              {formatInteger(catalogue.stats.brands)}
            </dd>
          </div>
          <div className="card border-base-300 bg-base-100 border p-5">
            <dt className="text-base-content/50 text-sm">Snapshot</dt>
            <dd className="text-base-content m-0 mt-1 text-2xl font-bold">
              {catalogueDate(catalogue.generatedAt)}
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <Features
      title="Designed for auditability"
      description="The pipeline does not discard upstream structure: normalized rows make queries convenient while raw JSON preserves provenance."
      features={PIPELINE_FEATURES}
    />

    <section className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="SQLite schema"
          description="Seven principal tables capture canonical products, nested structures, ingestion evidence, and full-text search."
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TABLES.map((table) => (
            <TableCard key={table.name} table={table} />
          ))}
        </div>
      </div>
    </section>

    <section className="py-20">
      <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 lg:grid-cols-2">
        <div>
          <SectionHead
            title="Run it locally"
            description="The data package is self-contained and uses uv for dependency resolution, execution, and tests."
          />
          <div className="card border-base-300 bg-base-100 rounded-2xl border p-5">
            <h3 className="text-base-content m-0 text-lg font-bold">
              Useful SQL
            </h3>
            <div className="join join-vertical mt-4 w-full">
              <div className="collapse-arrow join-item border-base-300 collapse border">
                <input type="checkbox" />
                <div className="collapse-title font-semibold">
                  Cheapest products
                </div>
                <div className="collapse-content">
                  <code className="text-sm">
                    SELECT name, price_amount_relevant_display FROM products
                    ORDER BY price_amount_relevant LIMIT 20;
                  </code>
                </div>
              </div>
              <div className="collapse-arrow join-item border-base-300 collapse border">
                <input type="checkbox" />
                <div className="collapse-title font-semibold">
                  Search full text
                </div>
                <div className="collapse-content">
                  <code className="text-sm">
                    SELECT p.* FROM products p JOIN product_fts f ON p.sku =
                    f.sku WHERE product_fts MATCH &apos;chocolate&apos;;
                  </code>
                </div>
              </div>
              <div className="collapse-arrow join-item border-base-300 collapse border">
                <input type="checkbox" />
                <div className="collapse-title font-semibold">
                  Inspect raw product JSON
                </div>
                <div className="collapse-content">
                  <code className="text-sm">
                    SELECT raw_json FROM products WHERE sku =
                    &apos;000000000000381903&apos;;
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Terminal
          lines={[
            '$ cd packages/data',
            '$ uv sync',
            '$ make sync',
            `synced ${formatInteger(catalogue.stats.products)} unique products into aldi-products.sqlite`,
            '$ uv run aldi-data summary',
            `products: ${formatInteger(catalogue.stats.products)}`,
            `price range: ${formatPence(catalogue.stats.price.minPence)}–${formatPence(catalogue.stats.price.maxPence)}; average ${formatPence(catalogue.stats.price.averagePence)}`,
            '$ uv run aldi-data query chocolate --json',
            '[{"name":"Milk Chocolate Digestives","price":"£0.99"}]',
            '$ uv run pytest -q',
            '7 passed',
          ]}
        />
      </div>
    </section>
  </main>
);

export default DataPage;
