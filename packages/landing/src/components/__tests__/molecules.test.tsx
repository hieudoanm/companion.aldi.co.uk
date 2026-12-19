import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PiBarcodeBold, PiDatabase } from 'react-icons/pi';
import CTA from '../molecules/CTA';
import Features from '../molecules/Features';
import Footer from '../molecules/Footer';
import Hero from '../molecules/Hero';
import Navbar from '../molecules/Navbar';
import SectionHead from '../molecules/SectionHead';
import Terminal from '../molecules/Terminal';
import ThemeToggle, {
  DARK_THEME,
  LIGHT_THEME,
  THEME_STORAGE_KEY,
} from '../molecules/ThemeToggle';

describe('CTA and Hero', () => {
  it('renders internal, external, and fragment links', () => {
    const html = renderToStaticMarkup(
      <>
        <CTA
          title="Main action"
          description="Description"
          primary={{ label: 'Internal', href: '/products/' }}
          secondary={{ label: 'Fragment', href: '#products' }}
        />
        <Hero
          title="Hero title"
          description="Hero description"
          primary={{
            label: 'External',
            href: 'https://example.com',
            external: true,
          }}
          stats={[{ value: '4,040', label: 'products' }]}>
          <div>visual child</div>
        </Hero>
      </>
    );
    expect(html).toContain('href="/products"');
    expect(html).toContain('href="#products"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('visual child');
    expect(html).not.toContain('undefined');
  });
});

describe('content molecules', () => {
  it('renders features, section headings, and footer links', () => {
    const html = renderToStaticMarkup(
      <>
        <SectionHead title="Section" description="Section description" />
        <Features
          title="Features"
          description="Feature description"
          features={[
            { icon: PiDatabase, title: 'SQLite', body: 'Canonical data' },
          ]}
        />
        <Footer
          name="Aldi UK Companion"
          tagline="Unofficial"
          githubUrl="https://github.com/hieudoanm/companion.aldi.co.uk"
        />
      </>
    );
    expect(html).toContain('Section description');
    expect(html).toContain('Canonical data');
    expect(html).toContain('#readme');
  });

  it('tokenizes terminal commands, urls, strings, keys, flags, and errors', () => {
    const html = renderToStaticMarkup(
      <Terminal
        lines={[
          '$ pnpm build --filter landing',
          '"name": "Aldi UK Companion"',
          'open https://hieudoanm.github.io/companion.aldi.co.uk/',
          'NODE_ENV=production next build',
          'ERROR failed {fatal} [denied]',
        ]}
      />
    );
    expect(html).toContain('pnpm');
    expect(html).toContain('underline');
    expect(html).toContain('text-red-500');
    expect(html).toContain('data-prefix="$"');
  });
});

describe('navigation and theme controls', () => {
  it('exposes the theme constants', () => {
    expect(THEME_STORAGE_KEY).toBe('aldicompanion-theme');
    expect(LIGHT_THEME).toBe('aldicompanion-light');
    expect(DARK_THEME).toBe('aldicompanion-dark');
  });

  it('renders the theme button and grouped navigation with a Pi mark', () => {
    const html = renderToStaticMarkup(
      <>
        <ThemeToggle />
        <Navbar
          name="Aldi UK Companion"
          mark={<PiBarcodeBold />}
          links={[{ label: 'Products', href: '/products/' }]}
          groups={[
            {
              label: 'Explore',
              items: [
                { label: 'Meal deals', href: '/meal-deals/' },
                { label: 'External', href: 'https://example.com' },
              ],
            },
          ]}
          githubUrl="https://github.com/hieudoanm/companion.aldi.co.uk"
        />
      </>
    );
    expect(html).toContain('Toggle dark mode');
    expect(html).toContain('Products');
    expect(html).toContain('Explore');
    expect(html).toContain('Mobile navigation');
  });

  it('can render a logo image when no icon mark is supplied', () => {
    const html = renderToStaticMarkup(
      <Navbar
        name="Logo"
        logoSrc="/logo.svg"
        links={[]}
        githubUrl="https://github.com/example/repo"
      />
    );
    expect(html).toContain('src="/logo.svg"');
  });
});
