import type { Metadata, NextPage } from 'next';
import ProductExplorer from '@/components/catalogue/ProductExplorer';

export const metadata: Metadata = {
  title: 'Products',
  description:
    'Search, filter, sort, and export the complete Aldi UK product and price catalogue.',
  alternates: { canonical: '/products/' },
};

const ProductsPage: NextPage = () => (
  <main>
    <ProductExplorer />
  </main>
);

export default ProductsPage;
