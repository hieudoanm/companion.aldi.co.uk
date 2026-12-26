import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Navbar from '../Navbar';

const PROPS = {
  name: 'X',
  logoSrc: '/logo.svg',
  githubUrl: 'https://github.com/a/b',
  links: [
    { label: 'Docs', href: '/docs' },
    { label: 'External', href: 'https://x.test/e' },
  ],
  groups: [
    {
      label: 'More',
      items: [
        { label: 'One', href: '/one' },
        { label: 'Two', href: 'https://x.test/two' },
      ],
    },
  ],
};

describe('Navbar', () => {
  it('renders the brand, links, and logo', () => {
    render(<Navbar {...PROPS} />);
    expect(screen.getByText('X')).toBeTruthy();
    expect(screen.getAllByText('Docs').length).toBeGreaterThan(0);
    expect(document.querySelector('img')).toBeTruthy();
  });

  it('renders without a logo', () => {
    const { container } = render(<Navbar {...PROPS} logoSrc={undefined} />);
    expect(container.querySelector('img')).toBeNull();
  });

  it('opens and closes a dropdown group', () => {
    render(<Navbar {...PROPS} />);
    const trigger = screen.getByRole('button', { name: /more/i });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByText('One').length).toBeGreaterThan(0);
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the dropdown after navigating', () => {
    render(<Navbar {...PROPS} />);
    fireEvent.click(screen.getByRole('button', { name: /more/i }));
    fireEvent.click(screen.getAllByText('One')[0]);
    expect(screen.queryAllByText('Two').length).toBeLessThanOrEqual(1); // mobile nav may render it
  });

  it('switches between dropdown groups', () => {
    render(
      <Navbar
        {...PROPS}
        groups={[
          { label: 'A', items: [{ label: 'a1', href: '/a1' }] },
          { label: 'B', items: [{ label: 'b1', href: '/b1' }] },
        ]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /^a$/i }));
    expect(screen.getAllByText('a1').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /^b$/i }));
    expect(screen.getAllByText('b1').length).toBeGreaterThan(0);
    expect(screen.queryAllByText('a1').length).toBeLessThanOrEqual(1);
  });
});
