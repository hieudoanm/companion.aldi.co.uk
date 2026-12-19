'use client';

import type { ChangeEvent, FC } from 'react';
import { useDeferredValue, useMemo, useState } from 'react';
import {
  PiArrowSquareOut,
  PiDownloadSimple,
  PiMagnifyingGlass,
  PiX,
} from 'react-icons/pi';
import SectionHead from '@/components/molecules/SectionHead';
import {
  catalogue,
  filterCatalogue,
  formatInteger,
  paginate,
  products,
  productsToCsv,
  type CatalogueProduct,
  type SortKey,
} from '@/lib/catalogue';

const PAGE_SIZE = 24;

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'name_asc', label: 'Name (A to Z)' },
  { value: 'name_desc', label: 'Name (Z to A)' },
  { value: 'price_asc', label: 'Price (low to high)' },
  { value: 'price_desc', label: 'Price (high to low)' },
  { value: 'newest', label: 'Newest first' },
];

const priceValue = (value: string): number | null => {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const pageWindow = (current: number, count: number): number[] => {
  const pages = new Set([1, count, current - 1, current, current + 1]);
  return [...pages]
    .filter((page) => page >= 1 && page <= count)
    .sort((a, b) => a - b);
};

const ProductImage: FC<{ product: CatalogueProduct }> = ({ product }) => {
  if (!product.imageUrl) {
    return (
      <div className="bg-base-200 text-base-content/40 flex h-full min-h-44 items-center justify-center text-sm">
        No image
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote catalogue assets are already sized by Aldi's image service
    <img
      src={product.imageUrl}
      alt=""
      loading="lazy"
      decoding="async"
      className="h-full max-h-52 w-full object-contain p-5 transition-transform duration-200 group-hover:scale-[1.03]"
    />
  );
};

const ProductCard: FC<{ product: CatalogueProduct }> = ({ product }) => (
  <article className="card border-base-300 bg-base-100 group overflow-hidden rounded-2xl border transition-shadow hover:shadow-xl">
    <a
      href={product.productUrl}
      target="_blank"
      rel="noreferrer"
      className="bg-base-200/55 block min-h-52">
      <ProductImage product={product} />
    </a>
    <div className="flex flex-1 flex-col p-5">
      <div className="mb-3 flex min-h-6 flex-wrap gap-1.5">
        {product.department === 'SpecialBuys' && (
          <span className="badge badge-accent badge-sm">Specialbuys</span>
        )}
        {product.discontinued && (
          <span className="badge badge-outline badge-sm">Discontinued</span>
        )}
      </div>
      <p className="text-primary m-0 mb-1 text-xs font-bold tracking-wide uppercase">
        {product.brand}
      </p>
      <h3 className="text-base-content m-0 text-base leading-snug font-bold">
        <a
          href={product.productUrl}
          target="_blank"
          rel="noreferrer"
          className="hover:text-primary">
          {product.name}
        </a>
      </h3>
      <p className="text-base-content/55 mt-2 line-clamp-2 text-xs">
        {product.categoryPath}
      </p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div>
          <p className="text-base-content m-0 text-2xl font-black tracking-tight tabular-nums">
            {product.priceDisplay ?? '—'}
          </p>
          {product.comparisonDisplay && (
            <p className="text-base-content/50 m-0 mt-1 text-xs">
              {product.comparisonDisplay}
            </p>
          )}
        </div>
        <a
          href={product.productUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${product.name} on Aldi UK`}
          className="btn btn-ghost btn-sm btn-square">
          <PiArrowSquareOut className="h-4 w-4" />
        </a>
      </div>
    </div>
  </article>
);

const FilterSelect: FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  entries: Array<{ name: string; count: number }>;
}> = ({ label, value, onChange, placeholder, entries }) => (
  <label className="form-control w-full">
    <span className="label-text mb-1.5 text-xs font-bold">{label}</span>
    <select
      className="select select-bordered w-full"
      value={value}
      onChange={(event) => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {entries.map((entry) => (
        <option key={entry.name} value={entry.name}>
          {entry.name} ({formatInteger(entry.count)})
        </option>
      ))}
    </select>
  </label>
);

const ProductExplorer: FC = () => {
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<SortKey>('relevance');
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(
    () =>
      filterCatalogue(products, {
        query: deferredQuery,
        department,
        category,
        brand,
        minPrice: priceValue(minPrice),
        maxPrice: priceValue(maxPrice),
        sort,
      }),
    [deferredQuery, department, category, brand, minPrice, maxPrice, sort]
  );

  const result = useMemo(
    () => paginate(filtered, page, PAGE_SIZE),
    [filtered, page]
  );
  const visiblePages = pageWindow(result.page, result.pageCount);

  const updateAndReset =
    (setter: (value: string) => void) => (value: string) => {
      setter(value);
      setPage(1);
    };

  const updateSort = (event: ChangeEvent<HTMLSelectElement>) => {
    setSort(event.target.value as SortKey);
    setPage(1);
  };

  const reset = () => {
    setQuery('');
    setDepartment('');
    setCategory('');
    setBrand('');
    setMinPrice('');
    setMaxPrice('');
    setSort('relevance');
    setPage(1);
  };

  const downloadCsv = () => {
    const blob = new Blob([productsToCsv(filtered)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aldi-products.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="products" className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="Query the catalogue"
          description={`${formatInteger(products.length)} products exported from SQLite into this static page. Search, filter, sort, and download the current result as CSV.`}
        />

        <div className="card border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm md:p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <label className="form-control md:col-span-2 lg:col-span-4">
              <span className="label-text mb-1.5 text-xs font-bold">
                Product, brand, category, or SKU
              </span>
              <div className="input input-bordered flex items-center gap-2">
                <PiMagnifyingGlass className="text-base-content/40 h-4 w-4 shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) =>
                    updateAndReset(setQuery)(event.target.value)
                  }
                  placeholder="Try milk, chocolate, Specially Selected, or 000000000000381903"
                  className="min-w-0 grow bg-transparent outline-none"
                />
              </div>
            </label>

            <FilterSelect
              label="Department"
              value={department}
              onChange={updateAndReset(setDepartment)}
              placeholder="All departments"
              entries={catalogue.departments}
            />
            <FilterSelect
              label="Category"
              value={category}
              onChange={updateAndReset(setCategory)}
              placeholder="All categories"
              entries={catalogue.categories.slice(0, 250)}
            />
            <FilterSelect
              label="Brand"
              value={brand}
              onChange={updateAndReset(setBrand)}
              placeholder="All brands"
              entries={catalogue.brands}
            />

            <label className="form-control w-full">
              <span className="label-text mb-1.5 text-xs font-bold">
                Sort by
              </span>
              <select
                className="select select-bordered w-full"
                value={sort}
                onChange={updateSort}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-1.5 text-xs font-bold">
                Minimum price
              </span>
              <input
                className="input input-bordered w-full"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="£0.00"
                value={minPrice}
                onChange={(event) =>
                  updateAndReset(setMinPrice)(event.target.value)
                }
              />
            </label>
            <label className="form-control w-full">
              <span className="label-text mb-1.5 text-xs font-bold">
                Maximum price
              </span>
              <input
                className="input input-bordered w-full"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="£100.00"
                value={maxPrice}
                onChange={(event) =>
                  updateAndReset(setMaxPrice)(event.target.value)
                }
              />
            </label>
            <div className="flex items-end gap-2 md:col-span-2">
              <button
                type="button"
                onClick={reset}
                className="btn btn-ghost flex-1">
                <PiX className="h-4 w-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={downloadCsv}
                className="btn btn-primary flex-1">
                <PiDownloadSimple className="h-4 w-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base-content m-0 text-2xl font-bold tracking-tight">
              {formatInteger(result.total)} matching product
              {result.total === 1 ? '' : 's'}
            </h3>
            <p className="text-base-content/55 m-0 mt-1 text-sm">
              Catalogue snapshot{' '}
              {catalogue.generatedAt
                ? new Date(catalogue.generatedAt).toLocaleString('en-GB')
                : 'unknown'}
            </p>
          </div>
          <p className="text-base-content/55 m-0 text-sm">
            Page {result.page} of {result.pageCount}
          </p>
        </div>

        {result.items.length ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((item) => (
              <ProductCard key={item.sku} product={item} />
            ))}
          </div>
        ) : (
          <div className="card border-base-300 bg-base-100 mt-6 rounded-2xl border p-12 text-center">
            <h4 className="text-base-content m-0 text-xl font-bold">
              No products found
            </h4>
            <p className="text-base-content/60 mx-auto mt-2 max-w-md text-sm">
              Try a broader term, clear the price constraints, or choose another
              department or brand.
            </p>
          </div>
        )}

        <nav
          aria-label="Product pages"
          className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={result.page <= 1}
            onClick={() => setPage((current) => Math.max(current - 1, 1))}>
            Previous
          </button>
          {visiblePages.map((item, index) => (
            <span key={item} className="inline-flex items-center gap-2">
              {index > 0 && item - visiblePages[index - 1] > 1 && (
                <span className="text-base-content/40">…</span>
              )}
              <button
                type="button"
                aria-current={item === result.page ? 'page' : undefined}
                className={`btn btn-sm ${item === result.page ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPage(item)}>
                {item}
              </button>
            </span>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={result.page >= result.pageCount}
            onClick={() =>
              setPage((current) => Math.min(current + 1, result.pageCount))
            }>
            Next
          </button>
        </nav>
      </div>
    </section>
  );
};

export default ProductExplorer;
