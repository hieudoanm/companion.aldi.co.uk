// @vitest-environment jsdom

import { act } from 'react';
import type { ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MealDealsExplorer from '../catalogue/MealDealsExplorer';
import ProductExplorer from '../catalogue/ProductExplorer';
import Navbar from '../molecules/Navbar';
import ThemeToggle, {
  DARK_THEME,
  LIGHT_THEME,
  THEME_STORAGE_KEY,
} from '../molecules/ThemeToggle';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

interface Rendered {
  container: HTMLElement;
  root: Root;
}

const rendered: Rendered[] = [];

const renderClient = async (ui: ReactElement): Promise<Rendered> => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(ui);
  });
  const result = { container, root };
  rendered.push(result);
  return result;
};

const flush = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const setNativeValue = (
  element: HTMLInputElement | HTMLSelectElement,
  value: string
) => {
  const prototype = element.constructor.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  setter?.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
};

const changeValue = async (
  element: HTMLInputElement | HTMLSelectElement,
  value: string
) => {
  await act(async () => {
    setNativeValue(element, value);
  });
  await flush();
};

const click = async (element: Element) => {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await flush();
};

const buttonByText = (
  container: HTMLElement,
  text: string
): HTMLButtonElement => {
  const button = [...container.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(text)
  );
  if (!button) throw new Error(`button not found: ${text}`);
  return button;
};

afterEach(async () => {
  while (rendered.length) {
    const item = rendered.pop();
    if (item) {
      await act(async () => {
        item.root.unmount();
      });
      item.container.remove();
    }
  }
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('ProductExplorer interactions', () => {
  it('filters to an empty state and resets back to the full catalogue', async () => {
    const { container } = await renderClient(<ProductExplorer />);
    const search = container.querySelector<HTMLInputElement>(
      'input[type="search"]'
    );
    expect(search).not.toBeNull();

    await changeValue(search!, 'definitely-not-an-aldi-product');
    expect(container.textContent).toContain('No products found');
    expect(container.textContent).toContain('0 matching products');

    await click(buttonByText(container, 'Reset'));
    expect(container.textContent).toContain('4,040 matching products');
  });

  it('paginates, changes sort and price bounds, and exports the filtered CSV', async () => {
    const { container } = await renderClient(<ProductExplorer />);

    await click(buttonByText(container, 'Next'));
    expect(container.textContent).toContain('Page 2 of');

    await click(buttonByText(container, 'Previous'));
    expect(container.textContent).toContain('Page 1 of');

    const selects = [
      ...container.querySelectorAll<HTMLSelectElement>('select'),
    ];
    await changeValue(selects[3], 'price_desc');
    expect(container.textContent).toContain('£69.99');

    const numericInputs = [
      ...container.querySelectorAll<HTMLInputElement>('input[type="number"]'),
    ];
    await changeValue(numericInputs[0], '1');
    await changeValue(numericInputs[1], '2');
    expect(container.textContent).not.toContain('4,040 matching products');

    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const createObjectURL = vi.fn(() => 'blob:catalogue');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    await click(buttonByText(container, 'Export CSV'));
    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(anchorClick).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:catalogue');
  });
});

describe('MealDealsExplorer interactions', () => {
  it('copies a basket shopping list and shows copied feedback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = await renderClient(<MealDealsExplorer />);
    await click(buttonByText(container, 'Copy list'));

    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText.mock.calls[0][0]).toContain(
      'Prices from the Aldi UK Companion catalogue snapshot'
    );
    expect(container.textContent).toContain('Copied');
  });

  it('uses the textarea fallback when the asynchronous clipboard is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    });

    const { container } = await renderClient(<MealDealsExplorer />);
    await click(buttonByText(container, 'Copy list'));

    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(container.textContent).toContain('Copied');
  });

  it('validates the strict budget ceiling and renders the no-result state', async () => {
    const { container } = await renderClient(<MealDealsExplorer />);
    const budget = container.querySelector<HTMLInputElement>(
      'input[type="number"]'
    );
    expect(budget).not.toBeNull();

    await changeValue(budget!, '2.01');
    expect(container.textContent).toContain(
      'Enter a positive budget of £2.00 or less.'
    );
    expect(container.textContent).not.toContain(
      'No basket fits those constraints'
    );

    await changeValue(budget!, '0.25');
    expect(container.textContent).toContain('No basket fits those constraints');
    expect(container.textContent).toContain('exact £2.00 basket');
  });

  it('applies meal-style, dietary, and ranking controls', async () => {
    const { container } = await renderClient(<MealDealsExplorer />);
    const selects = [
      ...container.querySelectorAll<HTMLSelectElement>('select'),
    ];
    expect(selects).toHaveLength(3);

    await changeValue(selects[0], 'South Asian-inspired');
    expect(container.textContent).toMatch(/1\s*matching meal baskets/);
    expect(container.textContent).toContain('Bean & potato curry bowl');

    await changeValue(selects[1], 'plant-leaning-words');
    expect(container.textContent).toContain('Dietary name exclusions');

    await changeValue(selects[2], 'cheapest');
    expect(container.textContent).toContain('cheapest basket');
  });
});

describe('Navbar and ThemeToggle interactions', () => {
  it('opens and closes navigation groups', async () => {
    const { container } = await renderClient(
      <Navbar
        name="Aldi UK Companion"
        links={[{ label: 'Products', href: '/products/' }]}
        groups={[
          {
            label: 'Explore',
            items: [{ label: 'Meal deals', href: '/meal-deals/' }],
          },
        ]}
        githubUrl="https://github.com/hieudoanm/companion.aldi.co.uk"
      />
    );

    const toggle = buttonByText(container, 'Explore');
    expect(container.querySelector('ul')).toBeNull();
    await click(toggle);
    expect(container.querySelector('ul')?.textContent).toContain('Meal deals');
    await click(toggle);
    expect(container.querySelector('ul')).toBeNull();
  });

  it('toggles and persists light and dark themes', async () => {
    document.documentElement.setAttribute('data-theme', DARK_THEME);
    const { container } = await renderClient(<ThemeToggle />);
    const button = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Toggle dark mode"]'
    );
    expect(button).not.toBeNull();

    await click(button!);
    expect(document.documentElement.dataset.theme).toBe(LIGHT_THEME);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(LIGHT_THEME);

    await click(button!);
    expect(document.documentElement.dataset.theme).toBe(DARK_THEME);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(DARK_THEME);
  });
});
