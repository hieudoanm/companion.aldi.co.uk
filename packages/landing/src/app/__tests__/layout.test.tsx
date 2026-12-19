import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/font/google', () => ({
  Inter: () => ({ className: 'inter-test' }),
}));

import RootLayout, { metadata } from '../layout';

describe('root layout', () => {
  it('exposes product metadata and icon configuration', () => {
    expect(metadata.title).toEqual({
      default: 'Aldi UK Companion — product & price explorer',
      template: '%s — Aldi UK Companion',
    });
    expect(metadata.openGraph?.siteName).toBe('Aldi UK Companion');
    expect(JSON.stringify(metadata.icons)).toContain('favicon.svg');
    expect(JSON.stringify(metadata.icons)).toContain('favicon.ico');
  });

  it('renders navigation, children, footer, and structured data', () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <main>page child</main>
      </RootLayout>
    );
    expect(html).toContain('Aldi UK Companion');
    expect(html).toContain('Meal deals');
    expect(html).toContain('page child');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('aldicompanion-theme');
  });
});
