import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import HomePage, { metadata as homeMetadata } from '../page';
import DataPage, { metadata as dataMetadata } from '../data/page';
import MealDealsPage, { metadata as mealMetadata } from '../meal-deals/page';
import ProductsPage, { metadata as productsMetadata } from '../products/page';
import ErrorPage from '../error';
import GlobalErrorPage from '../global-error';
import LoadingPage from '../loading';
import NotFoundPage from '../not-found';
import sitemap, { dynamic as sitemapDynamic } from '../sitemap';

describe('static pages', () => {
  it('renders the home page with catalogue and meal-deal previews', () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain('Every Aldi UK');
    expect(html).toContain('Query the catalogue');
    expect(html).toContain('Meal baskets for students');
    expect(html).toContain('Catalogue snapshot');
    expect(homeMetadata.alternates?.canonical).toBe('/');
  });

  it('renders the meal-deals page and strict-budget copy', () => {
    const html = renderToStaticMarkup(<MealDealsPage />);
    expect(html).toContain('Student meal baskets');
    expect(html).toContain('strictly under £2');
    expect(html).toContain('How to read these meal deals');
    expect(mealMetadata.title).toBe('Student meal deals under £2');
  });

  it('renders the products page', () => {
    const html = renderToStaticMarkup(<ProductsPage />);
    expect(html).toContain('Query the catalogue');
    expect(html).toContain('Export CSV');
    expect(productsMetadata.title).toBe('Products');
  });

  it('renders the data-pipeline page and schema documentation', () => {
    const html = renderToStaticMarkup(<DataPage />);
    expect(html).toContain('Public catalogue in, queryable SQLite out.');
    expect(html).toContain('product_categories');
    expect(html).toContain('ingestion_runs');
    expect(dataMetadata.title).toBe('Data pipeline');
  });

  it('renders loading, not-found, and error states', () => {
    expect(renderToStaticMarkup(<LoadingPage />)).toContain('Loading');
    const notFound = renderToStaticMarkup(<NotFoundPage />);
    expect(notFound).toContain('Page not found');
    expect(notFound).toContain('Return home');

    const reset = vi.fn();
    const error = renderToStaticMarkup(
      <ErrorPage error={new Error('catalogue failed')} reset={reset} />
    );
    expect(error).toContain('Something went wrong');
    expect(error).toContain('catalogue failed');
  });

  it('renders the global error document', () => {
    const html = renderToStaticMarkup(
      <GlobalErrorPage error={new Error('fatal export')} reset={vi.fn()} />
    );
    expect(html).toContain('<html');
    expect(html).toContain('fatal export');
    expect(html).toContain('Try again');
  });
});

describe('sitemap', () => {
  it('lists every public route in priority order', () => {
    expect(sitemapDynamic).toBe('force-static');
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toEqual([
      'https://hieudoanm.github.io/companion.aldi.co.uk/',
      'https://hieudoanm.github.io/companion.aldi.co.uk/meal-deals/',
      'https://hieudoanm.github.io/companion.aldi.co.uk/products/',
      'https://hieudoanm.github.io/companion.aldi.co.uk/data/',
    ]);
    expect(sitemap()[0].priority).toBe(1);
  });
});
