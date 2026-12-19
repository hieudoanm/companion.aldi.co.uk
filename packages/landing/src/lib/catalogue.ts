import catalogueJson from '@/data/catalogue.json';

export type CatalogueTuple = [
  sku: string,
  name: string,
  brand: string,
  department: string,
  category: string,
  categoryPath: string,
  pricePence: number | null,
  priceDisplay: string | null,
  comparisonDisplay: string | null,
  currencyCode: string,
  imageUrl: string | null,
  productUrl: string,
  onSaleDate: string | null,
  discontinued: boolean,
  sellingSize: string | null,
  comparisonPence: number | null,
];

export interface CatalogueProduct {
  sku: string;
  name: string;
  brand: string;
  department: string;
  category: string;
  categoryPath: string;
  pricePence: number | null;
  priceDisplay: string | null;
  comparisonDisplay: string | null;
  currencyCode: string;
  imageUrl: string | null;
  productUrl: string;
  onSaleDate: string | null;
  discontinued: boolean;
  sellingSize: string | null;
  comparisonPence: number | null;
  index: number;
}

export interface CountEntry {
  name: string;
  count: number;
}

export interface StaticCatalogue {
  schema: number;
  generatedAt: string | null;
  fields: string[];
  stats: {
    products: number;
    departments: number;
    brands: number;
    price: {
      minPence: number | null;
      maxPence: number | null;
      averagePence: number | null;
    };
  };
  departments: CountEntry[];
  brands: CountEntry[];
  categories: CountEntry[];
  products: CatalogueTuple[];
}

export type SortKey =
  | 'relevance'
  | 'name_asc'
  | 'name_desc'
  | 'price_asc'
  | 'price_desc'
  | 'newest';

export interface CatalogueFilters {
  query?: string;
  department?: string;
  category?: string;
  brand?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: SortKey;
}

export const catalogue = catalogueJson as unknown as StaticCatalogue;

export const products: CatalogueProduct[] = catalogue.products.map(
  (row, index) => ({
    sku: row[0],
    name: row[1],
    brand: row[2],
    department: row[3],
    category: row[4],
    categoryPath: row[5],
    pricePence: row[6],
    priceDisplay: row[7],
    comparisonDisplay: row[8],
    currencyCode: row[9],
    imageUrl: row[10],
    productUrl: row[11],
    onSaleDate: row[12],
    discontinued: row[13],
    sellingSize: row[14],
    comparisonPence: row[15],
    index,
  })
);

export const formatPence = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(value / 100);
};

export const formatInteger = (value: number | null | undefined): string =>
  new Intl.NumberFormat('en-GB').format(value ?? 0);

const collator = new Intl.Collator('en-GB', {
  sensitivity: 'base',
  numeric: true,
});

const tokensFor = (query: string): string[] =>
  query.trim().toLowerCase().split(/\s+/).filter(Boolean);

const haystack = (product: CatalogueProduct): string =>
  `${product.name} ${product.brand} ${product.sku} ${product.categoryPath}`.toLowerCase();

const relevanceScore = (
  product: CatalogueProduct,
  tokens: string[]
): number => {
  const name = product.name.toLowerCase();
  const brand = product.brand.toLowerCase();
  const category = product.categoryPath.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (name === token) score += 100;
    if (name.startsWith(token)) score += 45;
    if (name.includes(token)) score += 25;
    if (brand.includes(token)) score += 15;
    if (product.sku.toLowerCase() === token) score += 80;
    if (category.includes(token)) score += 8;
  }
  return score;
};

export const filterCatalogue = (
  source: CatalogueProduct[],
  filters: CatalogueFilters
): CatalogueProduct[] => {
  const tokens = tokensFor(filters.query ?? '');
  const department = filters.department?.toLowerCase() ?? '';
  const category = filters.category?.toLowerCase() ?? '';
  const brand = filters.brand?.toLowerCase() ?? '';
  const minPence =
    filters.minPrice === null || filters.minPrice === undefined
      ? null
      : Math.round(filters.minPrice * 100);
  const maxPence =
    filters.maxPrice === null || filters.maxPrice === undefined
      ? null
      : Math.round(filters.maxPrice * 100);

  const matches = source.filter((product) => {
    if (
      tokens.length &&
      !tokens.every((token) => haystack(product).includes(token))
    )
      return false;
    if (department && product.department.toLowerCase() !== department)
      return false;
    if (category && product.category.toLowerCase() !== category) return false;
    if (brand && product.brand.toLowerCase() !== brand) return false;
    if (minPence !== null) {
      if (product.pricePence === null || product.pricePence < minPence)
        return false;
    }
    if (maxPence !== null) {
      if (product.pricePence === null || product.pricePence > maxPence)
        return false;
    }
    return true;
  });

  const sort = filters.sort ?? 'relevance';
  const scores = new Map(
    matches.map((product) => [product.sku, relevanceScore(product, tokens)])
  );

  return [...matches].sort((left, right) => {
    switch (sort) {
      case 'price_asc':
        return (
          (left.pricePence ?? Number.POSITIVE_INFINITY) -
            (right.pricePence ?? Number.POSITIVE_INFINITY) ||
          collator.compare(left.name, right.name)
        );
      case 'price_desc':
        return (
          (right.pricePence ?? -1) - (left.pricePence ?? -1) ||
          collator.compare(left.name, right.name)
        );
      case 'name_desc':
        return collator.compare(right.name, left.name);
      case 'newest':
        return (
          (right.onSaleDate ?? '').localeCompare(left.onSaleDate ?? '') ||
          left.index - right.index
        );
      case 'relevance':
        if (!tokens.length) return left.index - right.index;
        return (
          (scores.get(right.sku) ?? 0) - (scores.get(left.sku) ?? 0) ||
          left.index - right.index
        );
      case 'name_asc':
      default:
        return collator.compare(left.name, right.name);
    }
  });
};

export const paginate = <T>(items: T[], page: number, pageSize: number) => {
  const pageCount = Math.max(Math.ceil(items.length / pageSize), 1);
  const currentPage = Math.min(Math.max(page, 1), pageCount);
  const start = (currentPage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: currentPage,
    pageCount,
    total: items.length,
  };
};

const csvCell = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const productsToCsv = (items: CatalogueProduct[]): string => {
  const columns = [
    'sku',
    'name',
    'brand',
    'department',
    'category',
    'categoryPath',
    'pricePence',
    'priceDisplay',
    'comparisonDisplay',
    'currencyCode',
    'productUrl',
    'sellingSize',
  ] as const;
  const rows = items.map((product) =>
    columns.map((column) => csvCell(product[column])).join(',')
  );
  return `${columns.join(',')}\n${rows.join('\n')}\n`;
};

export const catalogueDate = (value: string | null): string => {
  if (!value) return 'unknown';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
};
