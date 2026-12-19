import type { CatalogueProduct } from './catalogue';

export type DietaryMode =
  | 'any'
  | 'meat-free-words'
  | 'plant-leaning-words'
  | 'no-pork-words'
  | 'no-beef-words'
  | 'no-fish-words';

export type MealSort = 'recommended' | 'cheapest' | 'fullest';

export interface MealItem {
  role: string;
  product: CatalogueProduct;
}

export interface MealDeal {
  id: string;
  title: string;
  cuisine: string;
  description: string;
  preparation: string;
  instructions: string;
  items: MealItem[];
  totalPence: number;
  remainingPence: number;
  coverage: number;
  possibleCoverage: number;
  suitability: number;
  score: number;
}

interface RoleSlot {
  key: string;
  label: string;
  optional?: boolean;
  match: (product: CatalogueProduct) => boolean;
  exclude?: (product: CatalogueProduct) => boolean;
  score?: (product: CatalogueProduct) => number;
}

interface MealTemplate {
  id: string;
  title: string;
  cuisine: string;
  description: string;
  preparation: string;
  instructions: string;
  slots: RoleSlot[];
}

export interface UnitCost {
  pence: number;
  unit: 'kg' | 'litre' | 'each';
}

export interface StapleEntry {
  product: CatalogueProduct;
  unitCost: UnitCost;
}

export interface StapleSection {
  role: string;
  title: string;
  entries: StapleEntry[];
}

export interface ReadyMealValue {
  product: CatalogueProduct;
  grams: number;
  gramsPerPound: number;
}

export interface CuisineShelf {
  id: string;
  title: string;
  count: number;
  minPence: number | null;
  examples: CatalogueProduct[];
}

export const MEAL_BUDGET_CAP_PENCE = 200;

const FOOD_DEPARTMENTS = new Set([
  'Bakery',
  'Chilled Food',
  'Food Cupboard',
  'Fresh Food',
  'Frozen Food',
]);

const textOf = (product: CatalogueProduct): string =>
  `${product.name} ${product.brand}`.toLowerCase();

const hasAny = (product: CatalogueProduct, terms: string[]): boolean => {
  const text = textOf(product);
  return terms.some((term) => text.includes(term));
};

const inCategories = (
  product: CatalogueProduct,
  categories: string[]
): boolean => categories.includes(product.category);

const weightedTerms = (
  product: CatalogueProduct,
  entries: Array<[term: string, score: number]>
): number => {
  const text = textOf(product);
  return entries.reduce(
    (best, [term, score]) =>
      text.includes(term) ? Math.max(best, score) : best,
    0
  );
};

const meatFishTerms = [
  'chicken',
  'beef',
  'pork',
  'ham',
  'bacon',
  'sausage',
  'salami',
  'pepperoni',
  'chorizo',
  'lamb',
  'turkey',
  'duck',
  'fish',
  'tuna',
  'salmon',
  'prawn',
  'mackerel',
  'sardine',
  'seafood',
  'pâté',
  'pate',
];

const animalProductTerms = [
  ...meatFishTerms,
  'egg',
  'milk',
  'cheese',
  'yogurt',
  'yoghurt',
  'butter',
  'cream',
  'honey',
  'gelatine',
];

const porkTerms = [
  'pork',
  'ham',
  'bacon',
  'sausage',
  'salami',
  'pepperoni',
  'chorizo',
  'lard',
  'black pudding',
];

const fishTerms = [
  'fish',
  'tuna',
  'salmon',
  'prawn',
  'mackerel',
  'sardine',
  'seafood',
];

const dietaryTerms = (mode: DietaryMode): string[] => {
  switch (mode) {
    case 'meat-free-words':
      return meatFishTerms;
    case 'plant-leaning-words':
      return animalProductTerms;
    case 'no-pork-words':
      return porkTerms;
    case 'no-beef-words':
      return ['beef', 'steak'];
    case 'no-fish-words':
      return fishTerms;
    case 'any':
    default:
      return [];
  }
};

export const dietaryModeLabel = (mode: DietaryMode): string => {
  switch (mode) {
    case 'meat-free-words':
      return 'No obvious meat or fish words';
    case 'plant-leaning-words':
      return 'Plant-leaning name match';
    case 'no-pork-words':
      return 'No obvious pork words';
    case 'no-beef-words':
      return 'No obvious beef words';
    case 'no-fish-words':
      return 'No obvious fish words';
    case 'any':
    default:
      return 'No name exclusions';
  }
};

export const passesDietaryMode = (
  product: CatalogueProduct,
  mode: DietaryMode
): boolean => {
  const exclusions = dietaryTerms(mode);
  if (!exclusions.length) return true;
  const text = textOf(product);
  return !exclusions.some((term) => text.includes(term));
};

export const isFoodProduct = (product: CatalogueProduct): boolean =>
  FOOD_DEPARTMENTS.has(product.department) &&
  !product.discontinued &&
  product.pricePence !== null;

const sauceCategories = ['Sauces, Oils & Dressings', 'Herbs & Spices'];
const ricePastaCategory = 'Rice, Pasta & Noodles';
const produceCategories = [
  'Vegetables',
  'Fruit',
  'Vegetables & Sides',
  'Stir Fry Vegetables, Sauce & Noodles',
];

const riceOrNoodle = (product: CatalogueProduct): boolean =>
  inCategories(product, [
    ricePastaCategory,
    'Stir Fry Vegetables, Sauce & Noodles',
  ]) &&
  hasAny(product, ['rice', 'noodle', 'udon']) &&
  !hasAny(product, ['pudding']);

const pulseProtein = (product: CatalogueProduct): boolean =>
  hasAny(product, [
    'kidney beans',
    'black beans',
    'butter beans',
    'mixed beans',
    'baked beans',
    'chickpeas',
    'lentils',
    'red lentils',
  ]);

const sauceLike = (product: CatalogueProduct): boolean =>
  inCategories(product, sauceCategories);

export const MEAL_TEMPLATES: MealTemplate[] = [
  {
    id: 'south-asian-bean-curry',
    title: 'Bean & potato curry bowl',
    cuisine: 'South Asian-inspired',
    description:
      'A low-cost curry base built around rice, pulses, potato, and a curry sauce or spice shortcut.',
    preparation: 'Hob · 20–30 min',
    instructions:
      'Simmer the pulses and potato in the curry sauce, adding water as needed, then serve over the rice.',
    slots: [
      {
        key: 'carb',
        label: 'carb',
        match: (product) =>
          (inCategories(product, [
            ricePastaCategory,
            'Wraps, Naans, Pittas & Thins',
          ]) &&
            hasAny(product, ['rice', 'basmati', 'pilau', 'naan'])) ||
          false,
        exclude: (product) => hasAny(product, ['pudding']),
        score: (product) =>
          weightedTerms(product, [
            ['long grain white rice', 22],
            ['basmati', 18],
            ['pilau', 16],
            ['naan', 12],
            ['rice', 10],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          pulseProtein(product) || hasAny(product, ['cooked chicken']),
        score: (product) =>
          weightedTerms(product, [
            ['chickpeas', 20],
            ['lentils', 18],
            ['kidney beans', 16],
            ['black beans', 14],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        match: (product) =>
          inCategories(product, produceCategories) &&
          hasAny(product, ['potato', 'carrot', 'onion']),
        score: (product) =>
          weightedTerms(product, [
            ['potato', 18],
            ['carrot', 14],
            ['onion', 10],
          ]),
      },
      {
        key: 'flavour',
        label: 'flavour',
        match: (product) =>
          sauceLike(product) &&
          hasAny(product, [
            'curry',
            'tikka',
            'korma',
            'balti',
            'jalfrezi',
            'madras',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['curry cooking sauce', 26],
            ['tikka masala cooking sauce', 26],
            ['korma cooking sauce', 26],
            ['balti curry cooking sauce', 26],
            ['curry powder', 18],
            ['curry', 10],
          ]),
      },
    ],
  },
  {
    id: 'mexican-bean-wraps',
    title: 'Bean chilli wrap kit',
    cuisine: 'Mexican-inspired',
    description:
      'Tortillas, beans, onion, and chilli seasoning combine into a strict-budget wrap filling with multiple servings in most packs.',
    preparation: 'Hob · 15–20 min',
    instructions:
      'Cook the beans and onion with the seasoning and a splash of water, then spoon into the wraps.',
    slots: [
      {
        key: 'carb',
        label: 'wrap',
        match: (product) =>
          inCategories(product, [
            'Wraps, Naans, Pittas & Thins',
            ricePastaCategory,
          ]) && hasAny(product, ['tortilla', 'wrap', 'mexican style rice']),
        score: (product) =>
          weightedTerms(product, [
            ['tortilla wraps', 24],
            ['tortilla', 20],
            ['wrap', 15],
            ['mexican style rice', 10],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          hasAny(product, [
            'kidney beans',
            'black beans',
            'mixed beans',
            'cooked chicken',
          ]),
        exclude: (product) => hasAny(product, ['green beans']),
        score: (product) =>
          weightedTerms(product, [
            ['kidney beans', 20],
            ['mixed beans', 18],
            ['black beans', 16],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        match: (product) =>
          (inCategories(product, produceCategories) &&
            hasAny(product, ['onion', 'pepper', 'carrot'])) ||
          (product.category === 'Tins, Cans & Packets' &&
            hasAny(product, ['sweetcorn'])),
        exclude: (product) => hasAny(product, ['pickled', 'gherkin']),
        score: (product) =>
          weightedTerms(product, [
            ['onion', 18],
            ['pepper', 16],
            ['sweetcorn', 14],
            ['carrot', 8],
          ]),
      },
      {
        key: 'flavour',
        label: 'flavour',
        match: (product) =>
          sauceLike(product) &&
          hasAny(product, ['chilli con carne', 'fajita', 'taco', 'salsa']),
        score: (product) =>
          weightedTerms(product, [
            ['chilli con carne cooking sauce', 26],
            ['chilli con carne seasoning', 22],
            ['fajita', 20],
            ['taco', 14],
            ['salsa', 14],
          ]),
      },
    ],
  },
  {
    id: 'east-asian-noodle-bowl',
    title: 'Tuna or egg noodle stir-fry',
    cuisine: 'East Asian-inspired',
    description:
      'Instant noodles or rice are paired with a protein, onion or stir-fry vegetables, and a soy-based flavour shortcut.',
    preparation: 'Hob · 10–15 min',
    instructions:
      'Cook the noodles, fold through the protein and onion, then finish with the stir-fry sauce.',
    slots: [
      {
        key: 'carb',
        label: 'carb',
        match: riceOrNoodle,
        score: (product) =>
          weightedTerms(product, [
            ['instant noodles', 22],
            ['noodles', 18],
            ['udon', 16],
            ['rice', 10],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          hasAny(product, ['tuna', 'egg', 'tofu', 'cooked chicken', 'prawn']),
        exclude: (product) =>
          hasAny(product, ['egg fried rice', 'protein egg noodles']),
        score: (product) =>
          weightedTerms(product, [
            ['tuna chunks', 20],
            ['free range eggs', 18],
            ['tofu', 16],
            ['cooked chicken', 12],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        match: (product) =>
          inCategories(product, produceCategories) &&
          hasAny(product, [
            'stir fry',
            'spring onion',
            'diced onion',
            'onions',
            'pepper',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['stir fry', 24],
            ['spring onion', 18],
            ['diced onion', 12],
            ['pepper', 10],
          ]),
      },
      {
        key: 'flavour',
        label: 'flavour',
        match: (product) =>
          sauceLike(product) &&
          hasAny(product, [
            'stir fry sauce',
            'soy sauce',
            'teriyaki',
            'sweet chilli',
            'hoisin',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['stir fry sauce', 25],
            ['teriyaki', 22],
            ['soy sauce', 20],
            ['sweet chilli', 16],
          ]),
      },
    ],
  },
  {
    id: 'italian-bean-pasta',
    title: 'Bean & tomato pasta pot',
    cuisine: 'Italian-inspired',
    description:
      'A store-cupboard pasta basket using pulses for protein, onion or carrot, and a complete pasta sauce where the budget allows.',
    preparation: 'Hob · 15–20 min',
    instructions:
      'Simmer the pulses and onion in the pasta sauce while the pasta cooks, then combine everything in one pot.',
    slots: [
      {
        key: 'carb',
        label: 'pasta',
        match: (product) =>
          product.category === ricePastaCategory &&
          hasAny(product, [
            'pasta',
            'spaghetti',
            'orzo',
            'penne',
            'macaroni',
            'fusilli',
          ]),
        exclude: (product) => hasAny(product, ['pasta & sauce', 'pouch']),
        score: (product) =>
          weightedTerms(product, [
            ['spaghetti', 20],
            ['penne', 18],
            ['orzo', 16],
            ['macaroni', 14],
            ['pasta', 10],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          pulseProtein(product) ||
          hasAny(product, ['tuna chunks', 'cooked chicken']),
        exclude: (product) => hasAny(product, ['baked beans']),
        score: (product) =>
          weightedTerms(product, [
            ['lentils', 20],
            ['kidney beans', 18],
            ['chickpeas', 15],
            ['tuna chunks', 10],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        match: (product) =>
          inCategories(product, produceCategories) &&
          hasAny(product, ['onion', 'carrot', 'mushroom', 'tomato', 'spinach']),
        score: (product) =>
          weightedTerms(product, [
            ['onion', 18],
            ['carrot', 16],
            ['mushroom', 14],
            ['tomato', 10],
          ]),
      },
      {
        key: 'flavour',
        label: 'sauce',
        match: (product) =>
          sauceLike(product) &&
          hasAny(product, [
            'pasta sauce',
            'pesto',
            'bolognese',
            'lasagne sauce',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['pasta sauce', 28],
            ['bolognese pasta sauce', 28],
            ['pesto', 22],
            ['bolognese seasoning', 5],
          ]),
      },
    ],
  },
  {
    id: 'mediterranean-chickpea-pitta',
    title: 'Chickpea couscous pitta',
    cuisine: 'Mediterranean-inspired',
    description:
      'Flavoured couscous, chickpeas, crisp salad, and pitta form a flexible no-fuss lunch or dinner basket.',
    preparation: 'No oven · 10 min',
    instructions:
      'Hydrate the couscous, season or warm the chickpeas, then stuff everything into pitta with the salad.',
    slots: [
      {
        key: 'carb',
        label: 'couscous',
        match: (product) =>
          product.category === ricePastaCategory &&
          hasAny(product, ['cous cous', 'couscous']),
        score: (product) =>
          weightedTerms(product, [
            ['roasted vegetable cous cous', 22],
            ['moroccan medley cous cous', 22],
            ['spice infusion cous cous', 22],
            ['cous cous', 16],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          hasAny(product, ['chickpeas', 'falafel', 'lentils']),
        score: (product) =>
          weightedTerms(product, [
            ['chickpeas', 22],
            ['falafel', 18],
            ['lentils', 12],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        match: (product) =>
          inCategories(product, produceCategories) &&
          hasAny(product, ['salad', 'iceberg', 'cucumber', 'tomato', 'onion']),
        score: (product) =>
          weightedTerms(product, [
            ['salad', 20],
            ['iceberg', 18],
            ['cucumber', 14],
            ['tomato', 12],
            ['onion', 3],
          ]),
      },
      {
        key: 'pitta',
        label: 'pitta',
        optional: true,
        match: (product) =>
          product.category === 'Wraps, Naans, Pittas & Thins' &&
          hasAny(product, ['pitta']),
        score: () => 14,
      },
      {
        key: 'flavour',
        label: 'flavour',
        optional: true,
        match: (product) =>
          (sauceLike(product) ||
            inCategories(product, [
              'Party Food, Pies & Salads',
              'Tins, Cans & Packets',
              'Fruit',
            ])) &&
          hasAny(product, [
            'olives',
            'tzatziki',
            'hummus',
            'lemon',
            'feta',
            'harissa',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['tzatziki', 22],
            ['hummus', 20],
            ['olives', 16],
            ['lemon', 10],
          ]),
      },
    ],
  },
  {
    id: 'british-loaded-beans',
    title: 'Loaded beans & potato plate',
    cuisine: 'British comfort',
    description:
      'Beans, a potato or bread base, and cheese where it fits: a familiar high-comfort fallback after a long day.',
    preparation: 'Oven or microwave · 10–45 min',
    instructions:
      'Cook the potato or toast the bread, heat the beans, then add the produce and cheese topping.',
    slots: [
      {
        key: 'carb',
        label: 'base',
        match: (product) =>
          (inCategories(product, ['Bread', 'Bread Rolls']) &&
            hasAny(product, ['bread', 'loaf', 'roll', 'bap'])) ||
          (inCategories(product, produceCategories) &&
            hasAny(product, ['baking potato', 'baking potatoes'])),
        score: (product) =>
          weightedTerms(product, [
            ['toastie sliced loaf', 20],
            ['sliced loaf', 18],
            ['rolls', 15],
            ['baking potato', 10],
          ]),
      },
      {
        key: 'protein',
        label: 'protein',
        match: (product) =>
          hasAny(product, [
            'baked beans',
            'beans with sausages',
            'free range eggs',
            'tuna chunks',
          ]),
        score: (product) =>
          weightedTerms(product, [
            ['baked beans in tomato sauce', 22],
            ['baked beans', 18],
            ['free range eggs', 14],
          ]),
      },
      {
        key: 'produce',
        label: 'produce',
        optional: true,
        match: (product) =>
          inCategories(product, produceCategories) &&
          hasAny(product, ['onion', 'tomato', 'mushroom']),
        score: (product) =>
          weightedTerms(product, [
            ['tomato', 15],
            ['mushroom', 13],
            ['onion', 8],
          ]),
      },
      {
        key: 'dairy',
        label: 'dairy',
        optional: true,
        match: (product) =>
          inCategories(product, ['Cheese', 'Dairy']) &&
          hasAny(product, ['cheese', 'butter', 'spread']),
        score: (product) =>
          weightedTerms(product, [
            ['cheese singles', 22],
            ['cheese', 16],
            ['butter', 5],
          ]),
      },
    ],
  },
  {
    id: 'student-breakfast-oats',
    title: 'Banana oats breakfast kit',
    cuisine: 'Breakfast',
    description:
      'Porridge oats, shelf-stable milk, and a banana: simple, repeatable, and much cheaper per serving than a café breakfast.',
    preparation: 'Microwave or hob · 5 min',
    instructions:
      'Cook the oats with the milk or water, then slice the banana over the top.',
    slots: [
      {
        key: 'carb',
        label: 'oats',
        match: (product) =>
          product.category === 'Cereals & Snack Bars' &&
          hasAny(product, ['porridge oats', 'porridge', 'oat']),
        score: (product) =>
          weightedTerms(product, [
            ['porridge oats', 26],
            ['scottish oats', 24],
            ['porridge pot', 8],
            ['oat', 10],
          ]),
      },
      {
        key: 'dairy',
        label: 'milk',
        match: (product) =>
          inCategories(product, ['Milk', 'Yogurts']) &&
          hasAny(product, ['milk', 'soya drink', 'oat drink', 'yogurt']),
        exclude: (product) => hasAny(product, ['milkshake', 'flavoured milk']),
        score: (product) =>
          weightedTerms(product, [
            ['uht milk', 26],
            ['semi skimmed uht milk', 26],
            ['oat drink', 22],
            ['soya drink', 22],
            ['yogurt', 10],
          ]),
      },
      {
        key: 'produce',
        label: 'fruit',
        match: (product) =>
          product.category === 'Fruit' &&
          hasAny(product, ['banana', 'apple', 'berries', 'pear', 'mango']),
        score: (product) =>
          weightedTerms(product, [
            ['banana', 20],
            ['apples', 14],
            ['apple', 12],
            ['pear', 8],
          ]),
      },
    ],
  },
];

const candidateScore = (slot: RoleSlot, product: CatalogueProduct): number =>
  slot.score?.(product) ?? 0;

const slotMatches = (slot: RoleSlot, product: CatalogueProduct): boolean =>
  slot.match(product) && !(slot.exclude?.(product) ?? false);

const byPriceThenIndex = (
  left: CatalogueProduct,
  right: CatalogueProduct
): number =>
  (left.pricePence ?? Number.POSITIVE_INFINITY) -
    (right.pricePence ?? Number.POSITIVE_INFINITY) || left.index - right.index;

const candidatesFor = (
  source: CatalogueProduct[],
  slot: RoleSlot,
  budgetPence: number,
  dietaryMode: DietaryMode
): CatalogueProduct[] => {
  const eligible = source.filter(
    (product) =>
      isFoodProduct(product) &&
      (product.pricePence ?? Number.POSITIVE_INFINITY) < budgetPence &&
      passesDietaryMode(product, dietaryMode) &&
      slotMatches(slot, product)
  );
  const cheapest = [...eligible].sort(byPriceThenIndex).slice(0, 6);
  const cohesive = [...eligible]
    .sort(
      (left, right) =>
        candidateScore(slot, right) - candidateScore(slot, left) ||
        byPriceThenIndex(left, right)
    )
    .slice(0, 6);
  const unique = new Map<string, CatalogueProduct>();
  for (const product of [...cheapest, ...cohesive])
    unique.set(product.sku, product);
  return [...unique.values()].slice(0, 10);
};

const totalOf = (items: MealItem[]): number =>
  items.reduce((sum, item) => sum + (item.product.pricePence ?? 0), 0);

const comboKey = (items: MealItem[]): string =>
  items
    .map((item) => `${item.role}:${item.product.sku}`)
    .sort()
    .join('|');

const buildTemplateDeal = (
  template: MealTemplate,
  source: CatalogueProduct[],
  budgetPence: number,
  dietaryMode: DietaryMode
): MealDeal | null => {
  const candidates = template.slots.map((slot) =>
    candidatesFor(source, slot, budgetPence, dietaryMode)
  );
  const combinations = new Map<string, MealItem[]>();

  const walk = (slotIndex: number, selected: MealItem[], used: Set<string>) => {
    if (slotIndex >= template.slots.length) {
      const hasEveryRequired = template.slots.every(
        (slot) =>
          slot.optional || selected.some((item) => item.role === slot.label)
      );
      if (!hasEveryRequired) return;
      combinations.set(comboKey(selected), [...selected]);
      return;
    }

    const slot = template.slots[slotIndex];
    if (slot.optional) walk(slotIndex + 1, selected, used);
    for (const product of candidates[slotIndex]) {
      if (used.has(product.sku)) continue;
      const nextItems = [...selected, { role: slot.label, product }];
      if (totalOf(nextItems) >= budgetPence) continue;
      used.add(product.sku);
      walk(slotIndex + 1, nextItems, used);
      used.delete(product.sku);
    }
  };

  walk(0, [], new Set());
  if (!combinations.size) return null;

  const possibleCoverage = template.slots.length;
  const deals = [...combinations.values()].map((items) => {
    const totalPence = totalOf(items);
    const suitability = items.reduce((sum, item) => {
      const slot = template.slots.find(
        (candidate) => candidate.label === item.role
      );
      return sum + (slot ? candidateScore(slot, item.product) : 0);
    }, 0);
    const requiredCoverage = template.slots.filter(
      (slot) => !slot.optional && items.some((item) => item.role === slot.label)
    ).length;
    const optionalCoverage = template.slots.filter(
      (slot) => slot.optional && items.some((item) => item.role === slot.label)
    ).length;
    const coverage = requiredCoverage + optionalCoverage;
    const score = requiredCoverage * 100 + optionalCoverage * 32 + suitability;
    return {
      id: template.id,
      title: template.title,
      cuisine: template.cuisine,
      description: template.description,
      preparation: template.preparation,
      instructions: template.instructions,
      items,
      totalPence,
      remainingPence: budgetPence - totalPence,
      coverage,
      possibleCoverage,
      suitability,
      score,
    } satisfies MealDeal;
  });

  return deals.sort(
    (left, right) =>
      right.score - left.score ||
      left.totalPence - right.totalPence ||
      right.items.length - left.items.length ||
      left.items
        .map((item) => item.product.sku)
        .join('|')
        .localeCompare(right.items.map((item) => item.product.sku).join('|'))
  )[0];
};

export const buildMealDeals = (
  source: CatalogueProduct[],
  options: {
    budgetPence?: number;
    dietaryMode?: DietaryMode;
    cuisine?: string;
    sort?: MealSort;
  } = {}
): MealDeal[] => {
  const budgetPence = Math.min(
    options.budgetPence ?? MEAL_BUDGET_CAP_PENCE,
    MEAL_BUDGET_CAP_PENCE
  );
  const dietaryMode = options.dietaryMode ?? 'any';
  const templates = MEAL_TEMPLATES.filter(
    (template) =>
      !options.cuisine ||
      options.cuisine === 'all' ||
      template.cuisine === options.cuisine
  );
  const deals = templates
    .map((template) =>
      buildTemplateDeal(template, source, budgetPence, dietaryMode)
    )
    .filter((deal): deal is MealDeal => deal !== null);

  return deals.sort((left, right) => {
    switch (options.sort) {
      case 'cheapest':
        return left.totalPence - right.totalPence || right.score - left.score;
      case 'fullest':
        return (
          right.coverage - left.coverage ||
          left.totalPence - right.totalPence ||
          right.score - left.score
        );
      case 'recommended':
      default:
        return right.score - left.score || left.totalPence - right.totalPence;
    }
  });
};

export const availableMealStyles = (): Array<{
  value: string;
  label: string;
}> => [
  { value: 'all', label: 'All meal styles' },
  ...MEAL_TEMPLATES.map((template) => ({
    value: template.cuisine,
    label: template.cuisine,
  })).filter(
    (entry, index, entries) =>
      entries.findIndex((candidate) => candidate.value === entry.value) ===
      index
  ),
];

export const parseComparisonCost = (
  display: string | null
): UnitCost | null => {
  if (!display) return null;
  const match = display.match(
    /£\s*([\d.]+)\s*\/\s*([\d.]+)\s*(kg|g|l|ml|each)/i
  );
  if (!match) return null;
  const pounds = Number(match[1]);
  const quantity = Number(match[2]);
  if (!Number.isFinite(pounds) || !Number.isFinite(quantity) || quantity <= 0)
    return null;
  const rawPence = (pounds * 100) / quantity;
  const unitText = match[3].toLowerCase();
  if (unitText === 'kg') return { pence: rawPence, unit: 'kg' };
  if (unitText === 'g') return { pence: rawPence * 1000, unit: 'kg' };
  if (unitText === 'l') return { pence: rawPence, unit: 'litre' };
  if (unitText === 'ml') return { pence: rawPence * 1000, unit: 'litre' };
  return { pence: rawPence, unit: 'each' };
};

export const formatUnitCost = (unitCost: UnitCost): string =>
  `${new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(unitCost.pence / 100)}/${unitCost.unit}`;

const stapleMatchers: Array<{
  role: string;
  title: string;
  match: (product: CatalogueProduct) => boolean;
}> = [
  {
    role: 'carb',
    title: 'Carbohydrate staples',
    match: (product) =>
      inCategories(product, [
        ricePastaCategory,
        'Bread',
        'Bread Rolls',
        'Wraps, Naans, Pittas & Thins',
      ]) &&
      !hasAny(product, [
        'snack noodles',
        'pasta & sauce',
        'ready-to-heat',
        'seasoning',
      ]),
  },
  {
    role: 'protein',
    title: 'Protein staples',
    match: (product) =>
      pulseProtein(product) ||
      product.category === 'Eggs' ||
      hasAny(product, [
        'tuna chunks',
        'organic natural tofu',
        'organic smoked tofu',
      ]) ||
      (inCategories(product, ['Milk', 'Yogurts']) &&
        !hasAny(product, ['milkshake', 'flavoured milk'])),
  },
  {
    role: 'produce',
    title: 'Fruit & vegetables',
    match: (product) => inCategories(product, produceCategories),
  },
  {
    role: 'flavour',
    title: 'Flavour builders',
    match: (product) =>
      sauceLike(product) &&
      !hasAny(product, ['vinegar', 'table salt', 'croutons']),
  },
];

export const bestValueStaples = (
  source: CatalogueProduct[],
  dietaryMode: DietaryMode = 'any'
): StapleSection[] =>
  stapleMatchers.map((section) => {
    const entries = source
      .filter(
        (product) =>
          isFoodProduct(product) &&
          passesDietaryMode(product, dietaryMode) &&
          section.match(product)
      )
      .map((product) => ({
        product,
        unitCost: parseComparisonCost(product.comparisonDisplay),
      }))
      .filter((entry): entry is StapleEntry => entry.unitCost !== null);

    const selected: StapleEntry[] = [];
    const unitOrder: Array<UnitCost['unit']> = ['kg', 'litre', 'each'];
    for (const unit of unitOrder) {
      const grouped = entries
        .filter((entry) => entry.unitCost.unit === unit)
        .sort(
          (left, right) =>
            left.unitCost.pence - right.unitCost.pence ||
            byPriceThenIndex(left.product, right.product)
        );
      selected.push(...grouped.slice(0, unit === 'kg' ? 2 : 1));
    }

    return {
      role: section.role,
      title: section.title,
      entries: selected.slice(0, 4),
    };
  });

export const parsePackGrams = (sellingSize: string | null): number | null => {
  if (!sellingSize) return null;
  const match = sellingSize.match(/([\d.]+)\s*(kg|g)\b/i);
  if (!match) return null;
  const quantity = Number(match[1]);
  if (!Number.isFinite(quantity)) return null;
  return match[2].toLowerCase() === 'kg' ? quantity * 1000 : quantity;
};

export const heatAndEatValues = (
  source: CatalogueProduct[],
  options: {
    budgetPence?: number;
    dietaryMode?: DietaryMode;
    limit?: number;
  } = {}
): ReadyMealValue[] => {
  const budgetPence = options.budgetPence ?? MEAL_BUDGET_CAP_PENCE;
  return source
    .filter(
      (product) =>
        isFoodProduct(product) &&
        passesDietaryMode(product, options.dietaryMode ?? 'any') &&
        inCategories(product, ['Ready Meals', 'Food To Go', 'Soups']) &&
        (product.pricePence ?? Number.POSITIVE_INFINITY) < budgetPence
    )
    .map((product) => {
      const grams = parsePackGrams(product.sellingSize);
      if (!grams || !product.pricePence) return null;
      return {
        product,
        grams,
        gramsPerPound: grams / (product.pricePence / 100),
      } satisfies ReadyMealValue;
    })
    .filter((entry): entry is ReadyMealValue => entry !== null)
    .sort(
      (left, right) =>
        right.gramsPerPound - left.gramsPerPound ||
        (left.product.pricePence ?? 0) - (right.product.pricePence ?? 0)
    )
    .slice(0, options.limit ?? 8);
};

const SHELF_DEFINITIONS: Array<{ id: string; title: string; terms: string[] }> =
  [
    {
      id: 'south-asian',
      title: 'South Asian-inspired shelf',
      terms: [
        'curry',
        'tikka',
        'masala',
        'naan',
        'pilau',
        'korma',
        'balti',
        'lentil',
      ],
    },
    {
      id: 'east-asian',
      title: 'East Asian-inspired shelf',
      terms: [
        'stir fry',
        'soy sauce',
        'teriyaki',
        'hoisin',
        'chow mein',
        'noodles',
        'sesame',
      ],
    },
    {
      id: 'mexican',
      title: 'Mexican-inspired shelf',
      terms: [
        'chilli con carne',
        'chilli powder',
        'mexican',
        'fajita',
        'taco',
        'tortilla',
        'salsa',
        'nacho',
      ],
    },
    {
      id: 'mediterranean',
      title: 'Mediterranean-inspired shelf',
      terms: [
        'cous cous',
        'couscous',
        'pitta',
        'falafel',
        'hummus',
        'olives',
        'harissa',
      ],
    },
    {
      id: 'italian',
      title: 'Italian-inspired shelf',
      terms: ['pasta', 'spaghetti', 'pesto', 'bolognese', 'lasagne', 'pizza'],
    },
  ];

export const cuisineShelves = (
  source: CatalogueProduct[],
  dietaryMode: DietaryMode = 'any'
): CuisineShelf[] =>
  SHELF_DEFINITIONS.map((definition) => {
    const matches = source.filter(
      (product) =>
        isFoodProduct(product) &&
        passesDietaryMode(product, dietaryMode) &&
        (product.pricePence ?? Number.POSITIVE_INFINITY) < 100 &&
        hasAny(product, definition.terms)
    );
    const examples = [...matches].sort(byPriceThenIndex).slice(0, 3);
    return {
      id: definition.id,
      title: definition.title,
      count: matches.length,
      minPence: examples[0]?.pricePence ?? null,
      examples,
    } satisfies CuisineShelf;
  }).filter((shelf) => shelf.count > 0);

export const mealDealToText = (deal: MealDeal): string =>
  [
    `${deal.title} — ${(deal.totalPence / 100).toFixed(2)} total`,
    ...deal.items.map(
      (item) =>
        `- [${item.role}] ${item.product.name} (${item.product.priceDisplay ?? '—'}${item.product.sellingSize ? `, ${item.product.sellingSize}` : ''})`
    ),
    'Prices from the Aldi UK Companion catalogue snapshot; verify availability and labels in store.',
  ].join('\n');
