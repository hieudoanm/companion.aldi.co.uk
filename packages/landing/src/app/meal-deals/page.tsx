import type { Metadata, NextPage } from 'next';
import type { FC } from 'react';
import { PiBasket, PiForkKnife } from 'react-icons/pi';
import MealDealsExplorer from '@/components/catalogue/MealDealsExplorer';
import CTA from '@/components/molecules/CTA';
import Hero from '@/components/molecules/Hero';
import { formatInteger, formatPence, products } from '@/lib/catalogue';
import { buildMealDeals, MEAL_TEMPLATES } from '@/lib/meal-deals';

export const metadata: Metadata = {
  title: 'Student meal deals under £2',
  description:
    'Strict sub-£2 Aldi UK meal baskets for international students, with cuisine-inspired combinations, unit-price staples, heat-and-eat value rankings, and cautious dietary name exclusions.',
  alternates: { canonical: '/meal-deals/' },
};

const allDeals = buildMealDeals(products);
const featuredDeals = allDeals.slice(0, 3);
const cheapest = allDeals.length
  ? Math.min(...allDeals.map((deal) => deal.totalPence))
  : null;

const MealDealPreview: FC = () => (
  <div className="border-base-300 bg-base-100 mx-auto w-full max-w-md rounded-2xl border shadow-xl">
    <div className="border-base-300 flex items-center justify-between border-b px-5 py-4">
      <div>
        <p className="text-base-content m-0 font-bold">Tonight’s shortlist</p>
        <p className="text-base-content/50 m-0 mt-0.5 text-xs">
          Whole-pack totals, strictly below £2.00
        </p>
      </div>
      <span className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
        <PiBasket className="h-5 w-5" />
      </span>
    </div>
    <div className="divide-base-300 divide-y">
      {featuredDeals.map((deal) => (
        <a
          key={deal.id}
          href="#meal-finder"
          className="group flex items-center gap-4 px-5 py-4">
          <span className="bg-base-200 text-base-content/60 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
            <PiForkKnife className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-base-content group-hover:text-primary block truncate text-sm font-bold">
              {deal.title}
            </span>
            <span className="text-base-content/50 text-xs">
              {deal.cuisine} · {deal.items.length} ingredients
            </span>
          </span>
          <span className="text-right">
            <span className="text-base-content block text-lg font-black tabular-nums">
              {formatPence(deal.totalPence)}
            </span>
            <span className="text-base-content/45 text-xs">
              {formatPence(deal.remainingPence)} spare
            </span>
          </span>
        </a>
      ))}
    </div>
    <div className="border-base-300 border-t px-5 py-4">
      <p className="text-base-content/55 m-0 text-xs">
        Basket examples combine carbohydrates, protein, produce, and flavour
        shortcuts where the budget allows. They are not nutrition or dietary
        certifications.
      </p>
    </div>
  </div>
);

const MealDealsPage: NextPage = () => (
  <main>
    <Hero
      title="Student meal baskets that stay strictly under £2."
      description="Cuisine-inspired Aldi UK meal ideas built from the exported SQLite catalogue snapshot: rice and curry bowls, bean wraps, noodle stir-fries, couscous pittas, breakfast oats, and heat-and-eat backups."
      primary={{ label: 'Build my basket', href: '#meal-finder' }}
      secondary={{ label: 'Browse all products', href: '/products/' }}
      stats={[
        { value: '< £2.00', label: 'strict basket ceiling' },
        {
          value: formatInteger(MEAL_TEMPLATES.length),
          label: 'meal-style templates',
        },
        {
          value: cheapest === null ? '—' : formatPence(cheapest),
          label: 'cheapest current basket',
        },
      ]}>
      <MealDealPreview />
    </Hero>

    <MealDealsExplorer />

    <CTA
      title="Need a specific ingredient or brand instead?"
      description="Search the complete catalogue by price, category, department, SKU, or unit price and export the filtered result as CSV."
      primary={{
        label: 'Open the product explorer',
        href: '/products/',
      }}
      secondary={{
        label: 'Inspect the data pipeline',
        href: '/data/',
      }}
    />
  </main>
);

export default MealDealsPage;
