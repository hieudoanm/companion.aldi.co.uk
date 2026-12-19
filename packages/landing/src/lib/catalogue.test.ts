import { describe, expect, it } from 'vitest';
import {
  filterCatalogue,
  paginate,
  productsToCsv,
  type CatalogueProduct,
} from './catalogue';

const product = (overrides: Partial<CatalogueProduct>): CatalogueProduct => ({
  sku: '1',
  name: 'Semi Skimmed Milk',
  brand: 'COWBELLE',
  department: 'Chilled Food',
  category: 'Milk',
  categoryPath: 'Chilled Food / Milk',
  pricePence: 155,
  priceDisplay: '£1.55',
  comparisonDisplay: '£0.78/1 L',
  currencyCode: 'GBP',
  imageUrl: null,
  productUrl: 'https://www.aldi.co.uk/product/example-1',
  onSaleDate: null,
  discontinued: false,
  sellingSize: '2 l',
  comparisonPence: 78,
  index: 0,
  ...overrides,
});

describe('filterCatalogue', () => {
  const items = [
    product({ sku: '1', name: 'Semi Skimmed Milk', pricePence: 155, index: 0 }),
    product({ sku: '2', name: 'Chocolate Milk', pricePence: 129, index: 1 }),
    product({
      sku: '3',
      name: 'Orange Juice',
      brand: 'NATURE’S PICK',
      category: 'Juice',
      categoryPath: 'Drinks / Juice',
      pricePence: 250,
      index: 2,
    }),
  ];

  it('matches all query tokens across names, brands, categories, and SKUs', () => {
    expect(filterCatalogue(items, { query: 'chilled milk' })).toHaveLength(2);
    expect(filterCatalogue(items, { query: '2' })).toHaveLength(1);
  });

  it('applies dimension and price filters', () => {
    const result = filterCatalogue(items, {
      query: 'milk',
      department: 'Chilled Food',
      minPrice: 1,
      maxPrice: 2,
    });
    expect(result.map((item) => item.sku)).toEqual(['1', '2']);
  });

  it('rounds decimal price bounds to pence before comparison', () => {
    expect(
      filterCatalogue(items, {
        minPrice: 1.29,
        maxPrice: 2.29,
        sort: 'price_asc',
      }).map((item) => item.sku)
    ).toEqual(['2', '1']);
  });

  it('sorts by price and name deterministically', () => {
    expect(
      filterCatalogue(items, { sort: 'price_asc' }).map(
        (item) => item.pricePence
      )
    ).toEqual([129, 155, 250]);
    expect(filterCatalogue(items, { sort: 'name_desc' })[0].name).toBe(
      'Semi Skimmed Milk'
    );
  });
});

describe('paginate', () => {
  it('clamps the requested page and slices items', () => {
    const result = paginate([1, 2, 3, 4, 5], 3, 2);
    expect(result.page).toBe(3);
    expect(result.pageCount).toBe(3);
    expect(result.items).toEqual([5]);
  });
});

describe('productsToCsv', () => {
  it('escapes commas, quotes, and line breaks', () => {
    const csv = productsToCsv([product({ name: 'Milk, "large"\n2L' })]);
    expect(csv).toContain('"Milk, ""large""\n2L"');
  });
});
