import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import MealDealsExplorer from '../catalogue/MealDealsExplorer';
import ProductExplorer from '../catalogue/ProductExplorer';

describe('catalogue explorers', () => {
  it('renders the product explorer with filters, product cards, and pagination', () => {
    const html = renderToStaticMarkup(<ProductExplorer />);
    expect(html).toContain('Product, brand, category, or SKU');
    expect(html).toContain('4,040 matching products');
    expect(html).toContain('Export CSV');
    expect(html).toContain('Page 1 of');
    expect(html).toContain('Previous');
    expect(html).toContain('Next');
  });

  it('renders meal baskets and all supporting value sections', () => {
    const html = renderToStaticMarkup(<MealDealsExplorer />);
    expect(html).toContain('Build a strict sub-£2 basket');
    expect(html).toContain('Dietary name exclusions');
    expect(html).toContain('Bean &amp; potato curry bowl');
    expect(html).toContain('Heat-and-eat value lane');
    expect(html).toContain('Best-value student staples');
    expect(html).toContain('International flavour shelves under £1');
    expect(html).toContain('Whole-pack checkout total');
  });
});
