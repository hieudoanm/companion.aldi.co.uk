'use client';

import type { ChangeEvent, FC } from 'react';
import { useDeferredValue, useMemo, useState } from 'react';
import {
  PiArrowSquareOut,
  PiBasket,
  PiCheck,
  PiCopy,
  PiForkKnife,
  PiInfo,
  PiPackage,
  PiTag,
  PiTimer,
} from 'react-icons/pi';
import SectionHead from '@/components/molecules/SectionHead';
import {
  catalogue,
  catalogueDate,
  formatInteger,
  formatPence,
  products,
} from '@/lib/catalogue';
import {
  availableMealStyles,
  bestValueStaples,
  buildMealDeals,
  cuisineShelves,
  dietaryModeLabel,
  formatUnitCost,
  heatAndEatValues,
  MEAL_BUDGET_CAP_PENCE,
  mealDealToText,
  type DietaryMode,
  type MealDeal,
  type MealSort,
} from '@/lib/meal-deals';

const DIETARY_OPTIONS: DietaryMode[] = [
  'any',
  'meat-free-words',
  'plant-leaning-words',
  'no-pork-words',
  'no-beef-words',
  'no-fish-words',
];

const SORT_OPTIONS: Array<{ value: MealSort; label: string }> = [
  { value: 'recommended', label: 'Recommended balance' },
  { value: 'cheapest', label: 'Lowest checkout total' },
  { value: 'fullest', label: 'Most basket coverage' },
];

const mealStyles = availableMealStyles();

const copyText = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
};

const roleLabel = (role: string): string =>
  role.charAt(0).toUpperCase() + role.slice(1);

const ItemImage: FC<{ deal: MealDeal; index: number }> = ({ deal, index }) => {
  const item = deal.items[index];
  if (!item) return null;
  return item.product.imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- remote catalogue assets are already sized by Aldi's image service
    <img
      src={item.product.imageUrl}
      alt=""
      loading="lazy"
      decoding="async"
      className="border-base-300 bg-base-100 h-16 w-16 rounded-xl border object-contain p-1.5"
    />
  ) : (
    <span className="border-base-300 bg-base-100 text-base-content/30 flex h-16 w-16 items-center justify-center rounded-xl border">
      <PiPackage className="h-6 w-6" />
    </span>
  );
};

const DealCard: FC<{
  deal: MealDeal;
  copied: boolean;
  onCopy: (deal: MealDeal) => void;
}> = ({ deal, copied, onCopy }) => (
  <article className="card border-base-300 bg-base-100 overflow-hidden rounded-2xl border shadow-sm transition-shadow hover:shadow-lg">
    <div className="border-base-300 bg-base-200/60 border-b p-5">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="badge badge-outline">{deal.cuisine}</span>
        <span className="badge badge-outline gap-1">
          <PiTimer className="h-3 w-3" />
          {deal.preparation}
        </span>
        <span className="badge badge-primary">
          {deal.coverage}/{deal.possibleCoverage} basket roles
        </span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base-content m-0 text-xl font-bold tracking-tight">
            {deal.title}
          </h3>
          <p className="text-base-content/60 m-0 mt-2 text-sm">
            {deal.description}
          </p>
          <p className="text-base-content/50 m-0 mt-2 text-xs">
            <strong className="text-base-content/70">Quick method:</strong>{' '}
            {deal.instructions}
          </p>
        </div>
        <div className="text-right">
          <p className="text-base-content m-0 text-3xl font-black tracking-tight tabular-nums">
            {formatPence(deal.totalPence)}
          </p>
          <p className="text-base-content/50 m-0 mt-1 text-xs">
            {formatPence(deal.remainingPence)} headroom
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        {[0, 1, 2].map((index) => (
          <ItemImage key={index} deal={deal} index={index} />
        ))}
        {deal.items.length > 3 && (
          <span className="border-base-300 bg-base-100 text-base-content/60 flex h-16 w-16 items-center justify-center rounded-xl border text-sm font-bold">
            +{deal.items.length - 3}
          </span>
        )}
      </div>
    </div>

    <div className="flex-1 p-5">
      <ul className="m-0 list-none space-y-3 p-0">
        {deal.items.map((item) => (
          <li
            key={`${deal.id}-${item.role}`}
            className="flex items-start gap-3">
            <span className="badge badge-outline mt-0.5 min-w-20 shrink-0 justify-center text-[10px]">
              {roleLabel(item.role)}
            </span>
            <div className="min-w-0 flex-1">
              <a
                href={item.product.productUrl}
                target="_blank"
                rel="noreferrer"
                className="text-base-content hover:text-primary block text-sm leading-snug font-semibold">
                {item.product.name}
              </a>
              <p className="text-base-content/50 m-0 mt-0.5 text-xs">
                {item.product.sellingSize ?? 'pack size unavailable'}
                {item.product.comparisonDisplay
                  ? ` · ${item.product.comparisonDisplay}`
                  : ''}
              </p>
            </div>
            <span className="text-base-content text-sm font-bold tabular-nums">
              {item.product.priceDisplay}
            </span>
          </li>
        ))}
      </ul>
    </div>

    <div className="border-base-300 flex items-center justify-between gap-3 border-t p-4">
      <p className="text-base-content/50 m-0 text-xs">
        Whole-pack checkout total, not a per-serving estimate.
      </p>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => onCopy(deal)}>
        {copied ? (
          <PiCheck className="h-4 w-4" />
        ) : (
          <PiCopy className="h-4 w-4" />
        )}
        {copied ? 'Copied' : 'Copy list'}
      </button>
    </div>
  </article>
);

const StatCard: FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="border-base-300 bg-base-100 rounded-xl border p-4">
    <p className="text-base-content m-0 text-2xl font-black tracking-tight tabular-nums">
      {value}
    </p>
    <p className="text-base-content/55 m-0 mt-1 text-xs font-semibold">
      {label}
    </p>
  </div>
);

const MealDealsExplorer: FC = () => {
  const [budgetInput, setBudgetInput] = useState('2.00');
  const [dietaryMode, setDietaryMode] = useState<DietaryMode>('any');
  const [cuisine, setCuisine] = useState('all');
  const [sort, setSort] = useState<MealSort>('recommended');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const deferredBudgetInput = useDeferredValue(budgetInput);

  const budgetPounds = Number(deferredBudgetInput);
  const budgetValid =
    Number.isFinite(budgetPounds) &&
    budgetPounds > 0 &&
    budgetPounds <= MEAL_BUDGET_CAP_PENCE / 100;
  const budgetPence = budgetValid
    ? Math.round(budgetPounds * 100)
    : MEAL_BUDGET_CAP_PENCE;

  const deals = useMemo(
    () =>
      buildMealDeals(products, {
        budgetPence,
        dietaryMode,
        cuisine,
        sort,
      }),
    [budgetPence, dietaryMode, cuisine, sort]
  );
  const staples = useMemo(
    () => bestValueStaples(products, dietaryMode),
    [dietaryMode]
  );
  const heatAndEat = useMemo(
    () => heatAndEatValues(products, { budgetPence, dietaryMode }),
    [budgetPence, dietaryMode]
  );
  const shelves = useMemo(
    () => cuisineShelves(products, dietaryMode),
    [dietaryMode]
  );

  const cheapest = deals.length
    ? Math.min(...deals.map((deal) => deal.totalPence))
    : null;
  const average = deals.length
    ? Math.round(
        deals.reduce((sum, deal) => sum + deal.totalPence, 0) / deals.length
      )
    : null;
  const complete = deals.filter(
    (deal) => deal.coverage === deal.possibleCoverage
  ).length;

  const updateBudget = (event: ChangeEvent<HTMLInputElement>) =>
    setBudgetInput(event.target.value);

  const copyDeal = (deal: MealDeal) => {
    void copyText(mealDealToText(deal)).then(() => {
      setCopiedId(deal.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    });
  };

  return (
    <>
      <section id="meal-finder" className="py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <SectionHead
            title="Build a strict sub-£2 basket"
            description="Choose a checkout ceiling, meal style, and cautious name-exclusion mode. Every generated basket must cost less than your budget — exactly £2.00 does not pass a £2.00 ceiling."
          />

          <div className="card border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm md:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <label className="form-control w-full">
                <span className="label-text mb-1.5 text-xs font-bold">
                  Maximum checkout total
                </span>
                <div className="input input-bordered flex items-center gap-2">
                  <span className="text-base-content/45 font-bold">£</span>
                  <input
                    type="number"
                    min="0.25"
                    max="2"
                    step="0.01"
                    inputMode="decimal"
                    value={budgetInput}
                    onChange={updateBudget}
                    className="min-w-0 grow bg-transparent outline-none"
                    aria-invalid={!budgetValid}
                  />
                </div>
                {!budgetValid && (
                  <span
                    className="text-error mt-1.5 text-xs font-semibold"
                    role="alert">
                    Enter a positive budget of £2.00 or less.
                  </span>
                )}
              </label>

              <label className="form-control w-full">
                <span className="label-text mb-1.5 text-xs font-bold">
                  Meal style
                </span>
                <select
                  className="select select-bordered w-full"
                  value={cuisine}
                  onChange={(event) => setCuisine(event.target.value)}>
                  {mealStyles.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label-text mb-1.5 text-xs font-bold">
                  Dietary name exclusions
                </span>
                <select
                  className="select select-bordered w-full"
                  value={dietaryMode}
                  onChange={(event) =>
                    setDietaryMode(event.target.value as DietaryMode)
                  }>
                  {DIETARY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {dietaryModeLabel(option)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label-text mb-1.5 text-xs font-bold">
                  Rank by
                </span>
                <select
                  className="select select-bordered w-full"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as MealSort)}>
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="border-base-300 bg-base-200/55 mt-5 flex gap-3 rounded-xl border p-4">
              <PiInfo className="text-base-content/50 mt-0.5 h-5 w-5 shrink-0" />
              <p className="text-base-content/65 m-0 text-sm">
                Dietary modes only remove obvious words from product names and
                brands. Aldi’s public feed does not provide certification for
                halal, kosher, vegetarian, vegan, allergen, or
                cross-contamination status — always inspect the physical label.
                Totals are whole-pack checkout prices, not estimated cost per
                serving.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              value={formatInteger(deals.length)}
              label="matching meal baskets"
            />
            <StatCard
              value={cheapest === null ? '—' : formatPence(cheapest)}
              label="cheapest basket"
            />
            <StatCard
              value={average === null ? '—' : formatPence(average)}
              label="average basket total"
            />
            <StatCard
              value={formatInteger(complete)}
              label="maximum-coverage baskets"
            />
          </div>

          {budgetValid && deals.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {deals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  copied={copiedId === deal.id}
                  onCopy={copyDeal}
                />
              ))}
            </div>
          ) : budgetValid ? (
            <div
              className="border-error/40 bg-error/5 text-error mt-8 rounded-2xl border p-8 text-center"
              role="alert">
              <h3 className="m-0 text-xl font-bold">
                No basket fits those constraints
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm">
                Try raising the ceiling towards £2.00, choosing all meal styles,
                or using fewer name exclusions. The engine will not quietly
                round an exact £2.00 basket down.
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="bg-base-200 py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <SectionHead
            title="Heat-and-eat value lane"
            description={`Ready meals, food-to-go, and soups below your current ceiling, ranked by pack grams per pound. Snapshot from ${catalogueDate(catalogue.generatedAt)}.`}
          />
          {heatAndEat.length ? (
            <div className="card border-base-300 bg-base-100 overflow-x-auto rounded-2xl border shadow-sm">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Pack</th>
                    <th>Price</th>
                    <th>Value</th>
                    <th aria-label="Open product" />
                  </tr>
                </thead>
                <tbody>
                  {heatAndEat.map((entry) => (
                    <tr key={entry.product.sku}>
                      <td>
                        <div className="font-bold">{entry.product.name}</div>
                        <div className="text-base-content/50 text-xs">
                          {entry.product.category}
                        </div>
                      </td>
                      <td>{entry.product.sellingSize ?? '—'}</td>
                      <td className="font-bold tabular-nums">
                        {entry.product.priceDisplay}
                      </td>
                      <td className="tabular-nums">
                        {Math.round(entry.gramsPerPound)} g/£
                      </td>
                      <td>
                        <a
                          href={entry.product.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-ghost btn-sm btn-square"
                          aria-label={`Open ${entry.product.name} on Aldi UK`}>
                          <PiArrowSquareOut className="h-4 w-4" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border-base-300 bg-base-100 text-base-content/60 rounded-2xl border p-8 text-center">
              No heat-and-eat products fit the current budget and exclusions.
            </div>
          )}
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <SectionHead
            title="Best-value student staples"
            description="Unit-price leaders for the ingredients that make cheap meals repeatable. Weighted, liquid, and counted products are not directly interchangeable, so unit type is shown explicitly."
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {staples.map((section) => (
              <article
                key={section.role}
                className="card border-base-300 bg-base-100 rounded-2xl border p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
                    <PiTag className="h-5 w-5" />
                  </span>
                  <h3 className="text-base-content m-0 text-lg font-bold">
                    {section.title}
                  </h3>
                </div>
                {section.entries.length ? (
                  <ul className="m-0 list-none space-y-4 p-0">
                    {section.entries.map((entry) => (
                      <li key={entry.product.sku}>
                        <a
                          href={entry.product.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-base-content hover:text-primary block text-sm leading-snug font-semibold">
                          {entry.product.name}
                        </a>
                        <div className="mt-1 flex items-center justify-between gap-3 text-xs">
                          <span className="text-base-content/50">
                            {entry.product.priceDisplay} ·{' '}
                            {entry.product.sellingSize ?? 'pack unknown'}
                          </span>
                          <span className="text-base-content font-bold tabular-nums">
                            {formatUnitCost(entry.unitCost)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-base-content/55 m-0 text-sm">
                    No comparable staples under this exclusion mode.
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-base-200 py-20">
        <div className="mx-auto w-full max-w-6xl px-5">
          <SectionHead
            title="International flavour shelves under £1"
            description="Keyword-matched ingredients and shortcuts that can make a repetitive student pantry feel closer to home. These are inspiration signals, not claims of cultural authenticity."
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
            {shelves.map((shelf) => (
              <article
                key={shelf.id}
                className="card border-base-300 bg-base-100 rounded-2xl border p-5">
                <div className="bg-primary/10 text-primary mb-4 flex h-10 w-10 items-center justify-center rounded-xl">
                  <PiForkKnife className="h-5 w-5" />
                </div>
                <h3 className="text-base-content m-0 text-base font-bold">
                  {shelf.title}
                </h3>
                <p className="text-base-content/55 m-0 mt-2 text-sm">
                  {formatInteger(shelf.count)} matches
                  {shelf.minPence !== null
                    ? ` · from ${formatPence(shelf.minPence)}`
                    : ''}
                </p>
                <ul className="m-0 mt-4 list-none space-y-2 p-0">
                  {shelf.examples.map((product) => (
                    <li
                      key={product.sku}
                      className="flex items-start justify-between gap-3 text-xs">
                      <a
                        href={product.productUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-base-content/75 hover:text-primary font-semibold">
                        {product.name}
                      </a>
                      <span className="text-base-content shrink-0 font-bold tabular-nums">
                        {product.priceDisplay}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto w-full max-w-5xl px-5">
          <div className="card border-base-300 bg-base-100 rounded-2xl border p-7 md:p-8">
            <div className="flex items-start gap-4">
              <span className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <PiBasket className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-base-content m-0 text-2xl font-bold tracking-tight">
                  How to read these meal deals
                </h2>
                <div className="text-base-content/65 mt-4 grid gap-4 text-sm md:grid-cols-3">
                  <p className="m-0">
                    <strong className="text-base-content">
                      Strict budget:
                    </strong>{' '}
                    a £2.00 ceiling means the total must be £1.99 or less.
                    Multipack staples cost the full pack price at checkout even
                    though they may stretch across several meals.
                  </p>
                  <p className="m-0">
                    <strong className="text-base-content">
                      Coverage, not nutrition:
                    </strong>{' '}
                    carb/protein/produce/flavour roles make baskets more
                    meal-like, but the public feed has no calories, protein
                    grams, micronutrients, ingredients, or allergen data.
                  </p>
                  <p className="m-0">
                    <strong className="text-base-content">
                      Dynamic snapshot:
                    </strong>{' '}
                    prices, pack sizes, availability, and recipes can change.
                    Use the Aldi links and physical labels before buying,
                    especially for religious or medical dietary needs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default MealDealsExplorer;
