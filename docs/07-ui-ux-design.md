# 07 — UI/UX Design

## Visual system

- Themes are `aldicompanion-light` and `aldicompanion-dark`.
- Light theme: white base, black content. Dark theme: black base, white
  content.
- Neutral daisyUI roles (`primary`, `secondary`, `accent`, `info`, `success`,
  `warning`) intentionally map to black/white so they cannot introduce accent
  colour accidentally.
- `error` is the only coloured token: `#dc2626` in light mode and `#f87171` in
  dark mode.
- Product photographs may contain colour because they are catalogue content,
  not interface chrome.
- Typography is Inter through `next/font`; numeric/tabular pricing information
  should remain legible and compact.
- Iconography uses `react-icons/pi`; the product mark is `PiBarcodeBold`.

## Routes

| Route          | Purpose                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `/`            | product positioning, catalogue statistics, pipeline explanation, explorer preview, meal-deal preview |
| `/meal-deals/` | strict budget basket builder, ready-meal value, staples, flavour shelves                             |
| `/products/`   | full catalogue explorer and CSV export                                                               |
| `/data/`       | public data-pipeline and schema explanation                                                          |

## Interaction patterns

- Filters are controlled inputs and update results immediately.
- Price inputs are pounds in the UI but converted to integer pence for logic.
- Pagination clamps out-of-range pages rather than rendering empty states.
- Empty result sets use neutral explanatory copy; validation failures use red.
- External product links are visually identifiable and open the canonical
  Aldi page.
- Shopping-list copying provides explicit copied feedback.
- Theme choice persists in `localStorage` under `aldicompanion-theme`.

## Meal-deal UX requirements

- State clearly that totals are complete-pack checkout prices.
- Show both total price and remaining budget.
- Explain ingredient roles instead of presenting an unexplained product list.
- Include preparation time/equipment and concise instructions.
- Keep dietary caveats close to the controls, not buried in documentation.
- Use “inspired by” cuisine language rather than authenticity claims.

## Accessibility and responsiveness

- Inputs require accessible labels or associated text.
- Controls must remain keyboard-operable.
- Focus outlines must remain visible in both themes.
- Navigation must collapse into a usable mobile row; no horizontal overflow.
- Product images require useful alt text and graceful fallback when no image
  URL exists.
- Motion should be restrained; no animation is required to access content.
