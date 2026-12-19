import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import { PiBarcodeBold } from 'react-icons/pi';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('aldicompanion-theme');if(!t){t='aldicompanion-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/companion.aldi.co.uk';
const BASE =
  process.env.NODE_ENV === 'production' ? '/companion.aldi.co.uk' : '';

const NAV_LINKS = [
  { label: 'Meal deals', href: '/meal-deals/' },
  { label: 'Products', href: '/products/' },
  { label: 'Data pipeline', href: '/data/' },
];

const DESCRIPTION =
  'An unofficial, local-first Aldi UK product companion: the public catalogue is downloaded into SQLite with Python and uv, then exported into a fast static product and price explorer.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/companion.aldi.co.uk/'),
  title: {
    default: 'Aldi UK Companion — product & price explorer',
    template: '%s — Aldi UK Companion',
  },
  description: DESCRIPTION,
  keywords: [
    'Aldi UK',
    'product catalogue',
    'prices',
    'student meal deals',
    'cheap meals',
    'SQLite',
    'Python',
    'uv',
    'Next.js',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'data',
  openGraph: {
    siteName: 'Aldi UK Companion',
    type: 'website',
    title: 'Aldi UK Companion — product & price explorer',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/companion.aldi.co.uk/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Aldi UK Companion',
  applicationCategory: 'DataVisualization',
  operatingSystem: 'Any',
  description: DESCRIPTION,
  codeRepository: GITHUB,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en-GB"
    data-theme="aldicompanion-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
    <body
      suppressHydrationWarning
      className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="Aldi UK Companion"
        mark={<PiBarcodeBold className="h-7 w-7" aria-hidden="true" />}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="Aldi UK Companion"
        tagline="Unofficial catalogue explorer · MIT licensed"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
