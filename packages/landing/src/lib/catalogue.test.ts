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

  it('rejects mismatched dimensions and missing prices explicitly', () => {
    const priceless = product({
      sku: '0',
      name: 'Mystery Item',
      pricePence: null,
    });
    expect(filterCatalogue(items, { department: 'Frozen Food' })).toHaveLength(
      0
    );
    expect(filterCatalogue(items, { category: 'Bakery' })).toHaveLength(0);
    expect(filterCatalogue(items, { brand: 'UNKNOWN' })).toHaveLength(0);
    expect(filterCatalogue([priceless], { minPrice: 0 })).toHaveLength(0);
    expect(filterCatalogue([priceless], { maxPrice: 10 })).toHaveLength(0);
    expect(filterCatalogue([priceless], {})).toHaveLength(1);
  });

  it('covers every deterministic sort order including null price fallback', () => {
    const priceless = product({
      sku: '0',
      name: 'AAA Mystery Item',
      pricePence: null,
      onSaleDate: '2026-01-03',
    });
    const dated = product({
      sku: '4',
      name: 'AAA Milk',
      onSaleDate: '2026-01-02',
    });
    const source = [priceless, ...items, dated];

    expect(filterCatalogue(source, { sort: 'price_asc' }).at(-1)?.sku).toBe(
      '0'
    );
    expect(filterCatalogue(source, { sort: 'price_desc' }).at(-1)?.sku).toBe(
      '0'
    );
    expect(filterCatalogue(source, { sort: 'name_asc' })[0].sku).toBe('4');
    expect(filterCatalogue(source, { sort: 'newest' })[0].sku).toBe('0');
  });

  it('rewards exact, prefix, brand, SKU, and category relevance signals', () => {
    const source = [
      product({ sku: '1', name: 'Milk', index: 0 }),
      product({ sku: '2', name: 'Milk Chocolate', index: 1 }),
      product({ sku: '3', name: 'Chocolate Milk', index: 2 }),
      product({ sku: '4', name: 'Drink', brand: 'MILKY WAY', index: 3 }),
      product({ sku: 'milk', name: 'Drink', index: 4 }),
      product({
        sku: '5',
        name: 'Drink',
        categoryPath: 'Dairy / Milk Drinks',
        index: 5,
      }),
    ];
    const result = filterCatalogue(source, { query: 'milk' });
    expect(result[0].name).toBe('Milk');
    expect(result.map((item) => item.sku)).toEqual([
      '1',
      'milk',
      '2',
      '3',
      '4',
      '5',
    ]);
  });
});

describe('paginate', () => {
  it('clamps the requested page and slices items', () => {
    const result = paginate([1, 2, 3, 4, 5], 3, 2);
    expect(result.page).toBe(3);
    expect(result.pageCount).toBe(3);
    expect(result.items).toEqual([5]);
  });

  it('clamps low pages and handles an empty collection', () => {
    expect(paginate([1, 2], 0, 1).page).toBe(1);
    const empty = paginate([], 10, 10);
    expect(empty.page).toBe(1);
    expect(empty.pageCount).toBe(1);
    expect(empty.items).toEqual([]);
  });
});

describe('productsToCsv', () => {
  it('escapes commas, quotes, and line breaks', () => {
    const csv = productsToCsv([product({ name: 'Milk, "large"\n2L' })]);
    expect(csv).toContain('"Milk, ""large""\n2L"');
  });

  it('serializes null optional cells as empty cells', () => {
    const csv = productsToCsv([
      product({ comparisonDisplay: null, sellingSize: null }),
    ]);
    const row = csv.trimEnd().split('\n')[1];
    expect(row).toContain(',GBP,');
    expect(row.endsWith(',')).toBe(true);
  });
});
