import { describe, expect, it } from 'vitest';
import { products, type CatalogueProduct } from './catalogue';
import {
  availableMealStyles,
  bestValueStaples,
  buildMealDeals,
  cuisineShelves,
  formatUnitCost,
  heatAndEatValues,
  mealDealToText,
  parseComparisonCost,
  parsePackGrams,
  passesDietaryMode,
} from './meal-deals';

const byName = (name: string): CatalogueProduct => {
  const product = products.find((candidate) => candidate.name === name);
  if (!product) throw new Error(`missing fixture product: ${name}`);
  return product;
};

describe('buildMealDeals', () => {
  it('builds strict sub-£2 baskets across multiple meal styles', () => {
    const deals = buildMealDeals(products);
    expect(deals.length).toBeGreaterThanOrEqual(7);
    expect(
      new Set(deals.map((deal) => deal.cuisine)).size
    ).toBeGreaterThanOrEqual(7);
    for (const deal of deals) {
      expect(deal.totalPence).toBeLessThan(200);
      expect(deal.remainingPence).toBeGreaterThan(0);
      expect(deal.coverage).toBeGreaterThanOrEqual(3);
      expect(new Set(deal.items.map((item) => item.product.sku)).size).toBe(
        deal.items.length
      );
    }
  });

  it('finds coherent staple combinations rather than only isolated snacks', () => {
    const deals = buildMealDeals(products);
    const curry = deals.find((deal) => deal.id === 'south-asian-bean-curry');
    const wraps = deals.find((deal) => deal.id === 'mexican-bean-wraps');
    const breakfast = deals.find(
      (deal) => deal.id === 'student-breakfast-oats'
    );

    expect(curry?.items.map((item) => item.product.name)).toEqual(
      expect.arrayContaining([
        'Long Grain White Rice',
        'Red Kidney Beans',
        'Baking Potato',
      ])
    );
    expect(wraps?.totalPence).toBe(192);
    expect(breakfast?.items.map((item) => item.product.name)).toEqual(
      expect.arrayContaining(['Porridge Oats', 'Skimmed UHT Milk', 'Banana'])
    );
  });

  it('respects smaller strict budgets', () => {
    const deals = buildMealDeals(products, { budgetPence: 180 });
    expect(deals.length).toBeGreaterThan(0);
    expect(deals.every((deal) => deal.totalPence < 180)).toBe(true);
  });

  it('uses product names rather than aisle categories for plant-leaning exclusions', () => {
    expect(
      passesDietaryMode(
        byName('UHT Unsweetened Soya Drink'),
        'plant-leaning-words'
      )
    ).toBe(true);
    expect(
      passesDietaryMode(byName('Skimmed UHT Milk'), 'plant-leaning-words')
    ).toBe(false);

    const deals = buildMealDeals(products, {
      dietaryMode: 'plant-leaning-words',
    });
    const breakfast = deals.find(
      (deal) => deal.id === 'student-breakfast-oats'
    );
    expect(
      breakfast?.items.some(
        (item) => item.product.name === 'UHT Unsweetened Soya Drink'
      )
    ).toBe(true);
    expect(deals.some((deal) => deal.id === 'east-asian-noodle-bowl')).toBe(
      false
    );
  });

  it('can filter to one meal style and sort by checkout total', () => {
    const deals = buildMealDeals(products, {
      cuisine: 'South Asian-inspired',
      sort: 'cheapest',
    });
    expect(deals).toHaveLength(1);
    expect(deals[0].cuisine).toBe('South Asian-inspired');
  });

  it('sorts by basket coverage when requested', () => {
    const deals = buildMealDeals(products, { sort: 'fullest' });
    expect(deals.length).toBeGreaterThan(1);
    for (let index = 1; index < deals.length; index += 1) {
      expect(deals[index - 1].coverage).toBeGreaterThanOrEqual(
        deals[index].coverage
      );
    }
  });

  it('exposes unique meal-style options with an all-styles first option', () => {
    const styles = availableMealStyles();
    expect(styles[0]).toEqual({ value: 'all', label: 'All meal styles' });
    expect(new Set(styles.map((style) => style.value)).size).toBe(
      styles.length
    );
  });
});

describe('unit and pack parsing', () => {
  it('normalises comparison prices by weight, volume, and count', () => {
    expect(parseComparisonCost('£0.55/100 G')).toEqual({
      pence: 550,
      unit: 'kg',
    });
    expect(parseComparisonCost('£0.78/1 L')).toEqual({
      pence: 78,
      unit: 'litre',
    });
    expect(parseComparisonCost('£0.08/1 Each')).toEqual({
      pence: 8,
      unit: 'each',
    });
    expect(formatUnitCost({ pence: 52, unit: 'kg' })).toBe('£0.52/kg');
    expect(parseComparisonCost('not a comparison price')).toBeNull();
    expect(parseComparisonCost('£1.00/0 KG')).toBeNull();
  });

  it('parses metric pack sizes and rejects counted packs', () => {
    expect(parsePackGrams('400 g')).toBe(400);
    expect(parsePackGrams('0.24 Kg drained')).toBe(240);
    expect(parsePackGrams('6 Each')).toBeNull();
  });
});

describe('value discovery helpers', () => {
  it('ranks heat-and-eat foods by grams per pound within budget', () => {
    const values = heatAndEatValues(products);
    expect(values.length).toBeGreaterThan(0);
    expect(
      values.every((entry) => (entry.product.pricePence ?? 999) < 200)
    ).toBe(true);
    expect(values[0].gramsPerPound).toBeGreaterThanOrEqual(
      values.at(-1)?.gramsPerPound ?? 0
    );
  });

  it('returns unit-priced staple sections', () => {
    const sections = bestValueStaples(products);
    expect(sections.map((section) => section.role)).toEqual([
      'carb',
      'protein',
      'produce',
      'flavour',
    ]);
    expect(sections[0].entries[0].product.name).toBe('Orzo Pasta');
  });

  it('matches cuisine shelves by product names instead of broad aisle names', () => {
    const shelves = cuisineShelves(products);
    const eastAsian = shelves.find((shelf) => shelf.id === 'east-asian');
    expect(eastAsian?.count).toBeGreaterThan(0);
    expect(
      eastAsian?.examples.some((product) => product.name === 'Orzo Pasta')
    ).toBe(false);
  });
});

describe('mealDealToText', () => {
  it('creates a copyable shopping list with prices and pack sizes', () => {
    const deal = buildMealDeals(products)[0];
    const text = mealDealToText(deal);
    expect(text).toContain(deal.title);
    expect(text).toContain('total');
    expect(text).toContain('verify availability');
    expect(text.split('\n').length).toBeGreaterThan(deal.items.length);
  });
});
