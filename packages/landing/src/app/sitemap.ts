import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE_URL = 'https://hieudoanm.github.io/companion.aldi.co.uk';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${BASE_URL}/`, changeFrequency: 'daily', priority: 1 },
  { url: `${BASE_URL}/meal-deals/`, changeFrequency: 'daily', priority: 0.95 },
  { url: `${BASE_URL}/products/`, changeFrequency: 'daily', priority: 0.9 },
  { url: `${BASE_URL}/data/`, changeFrequency: 'weekly', priority: 0.7 },
];

export default sitemap;
