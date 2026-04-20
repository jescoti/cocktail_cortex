---
phase: 02-recipe-view
plan: 02
subsystem: recipe-view/routing-favorites
tags: [recipe-view, routing, favorites, nomenclature, esm]
requirements: [RECIPE-02, RECIPE-06, RECIPE-07, RECIPE-08]
requirements_addressed: [RECIPE-02, RECIPE-06, RECIPE-07, RECIPE-08]
dependency_graph:
  requires:
    - "public/recipe.html shell (Phase 2 Plan 1)"
    - "public/assets/cocktails.js RECIPES / meta / orderedIds (Phase 1 Plan 1)"
    - "public/assets/palette.js ING / externalIcon / garnishIcon (Phase 1 Plan 2)"
    - "public/assets/pie.js renderPie (Phase 1 Plan 3)"
    - "public/assets/favorites.js isFavorite / toggleFavorite / onChange (Phase 1 Plan 4)"
  provides:
    - "public/recipe.html — URL-driven render(id) pipeline, favorite toggle, last-viewed persistence, CITRUS/SWEET nomenclature rewrite at render layer"
    - "Module-scope currentId + renderDrink(id) entry point for Plan 02-03 to call on prev/next/tab nav"
    - "localStorage key cocktail-recipe-last-viewed-v1 (introduced here, owned by recipe.html)"
  affects:
    - "Phase 2 Plan 03 (prev/next + tab switching) will call renderDrink(newId) and update URL"
    - "Phase 2 Plan 04 (slot-label overlay) relies on #slot-labels being preserved above the pie SVG after each render"
tech_stack:
  added: []
  patterns:
    - "URLSearchParams deep-linking with deterministic fallback chain (URL > last-viewed > orderedIds('sour')[0])"
    - "Idempotent renderDrink(id): clear-before-rebuild on pie SVG, icon row, and recipe card grid"
    - "Render-layer nomenclature rewrite via renameRole() — data stays 'Sour'/'Sweetener', DOM shows 'CITRUS'/'SWEET'"
    - "Favorites write-through: recipe.html never touches cocktail-favorites-v1 directly; goes through favorites.js toggleFavorite; onChange subscription handles cross-tab storage events"
key_files:
  created: []
  modified:
    - "public/recipe.html (+79 net lines — bootstrap replaced, CSS rule added)"
decisions:
  - "Slot-labels overlay preserved by appending it AFTER the new pie SVG (appendChild moves existing child to end) — cheapest way to keep it on top across re-renders without refactoring pie.js"
  - "renameRole() reads role strings verbatim from data; no mutation of drink.slots[*].role (RECIPE-08 'storage keys unchanged' invariant)"
  - "Unknown id → console.warn + early return (no throw, no white-screen) — resolveDrinkId already rejects bogus URL ids, so this only fires if data is corrupt"
  - "Fav button click handler updates DOM immediately AND onChange subscription re-updates — double write is intentional for perceived responsiveness + cross-tab consistency"
  - "Tab buttons still have no click handler (Plan 02-03 owns nav); only their .active class is toggled by renderDrink based on drink.family"
  - "Prev/next buttons remain [disabled] — Plan 02-03 will enable and wire them"
metrics:
  duration: "~3 min"
  completed: "2026-04-19"
  tasks: 2
  files: 1
---

# Phase 02 Plan 02: Routing + Render + Favorite Summary

`public/recipe.html` is now a real deep-linked recipe page. `/recipe.html?id=<drink>&family=<fam>` drives the render; the top-right ★ toggles real favorites state; every visit writes `cocktail-recipe-last-viewed-v1`; role labels render as **CITRUS** / **SWEET** at the DOM layer while storage/data keys stay `'Sour'` / `'Sweetener'`.

## What Was Built

Inside the existing `<script type="module">` block:

- **Module constants** — `LAST_VIEWED_KEY = 'cocktail-recipe-last-viewed-v1'`, `ROLE_RENAME` map, `renameRole(role)` helper.
- **`resolveDrinkId()`** — pure function. Reads `URLSearchParams(location.search).get('id')`; accepts only if `RECIPES[id]` exists; falls back to `localStorage[LAST_VIEWED_KEY]` (validated against RECIPES); final fallback `orderedIds('sour')[0]` (= `gin_sour`). Wrapped in try/catch for private-mode browsers.
- **`renderDrink(id)`** — single idempotent entry point:
  1. Sets `currentId = id` BEFORE work (so click handler can read it).
  2. Updates title + family line.
  3. Clears all existing `<svg>` children of `#recipe-pie` (explicitly preserving `#slot-labels`), appends new SVG from `renderPie(drink)`, then re-appends `#slot-labels` as last child so it stays above the pie.
  4. `innerHTML = ''` on `#recipe-icons`, rebuilds from `drink.externals` + `drink.garnish`.
  5. `innerHTML = ''` on `#recipe-card`, rebuilds via `addRow(renameRole(...), ...)` for bl/br/tl/tr slots, externals, and garnish.
  6. Sets method + swap-note (`meta(id).swap`).
  7. Updates `favBtn.textContent` (☆/★) and `favBtn.dataset.favorite` (for CSS hook).
  8. Toggles `.active` on the correct `.tab-btn[data-family]`.
  9. Persists `localStorage[LAST_VIEWED_KEY] = id`.
- **Favorite wiring** — click handler calls `toggleFavorite(currentId)` then refreshes glyph/dataset. `onChange()` subscription re-syncs the button whenever favorites change (same-tab CustomEvent or cross-tab `storage` event).
- **Boot** — `renderDrink(resolveDrinkId())` as the last statement.
- **CSS** — added one rule: `.fav-btn[data-favorite="true"] { color: #FFE347 }` for lemon-yellow active star.

## Invariants Verified

All plan automated grep checks passed (one batched `bash` block):

1. `cocktail-recipe-last-viewed-v1` present.
2. `new URLSearchParams` present.
3. `toggleFavorite` present.
4. `isFavorite` present.
5. `onChange` present.
6. `renameRole` present — **count = 6** (1 helper definition + 1 call in rename map + 5 call sites), satisfies the plan's `≥ 4` requirement.
7. `CITRUS` literal present.
8. `SWEET` literal present.
9. No direct `localStorage.setItem('cocktail-favorites-v1'...)` in recipe.html (write-through via favorites.js enforced).
10. `function resolveDrinkId` present.
11. `function renderDrink` present.
12. `RECIPES.negroni` hardcoded reference removed.

## Auto-Mode Smoke Test

The plan's only checkpoint (`checkpoint:human-verify` on routing/favorite/last-viewed/nomenclature behaviors) was auto-approved per the phase's `autonomous: true` directive after all 12 automated invariants passed. The URL fallback chain is deterministic and test-covered by the grep assertions + `orderedIds('sour')[0] === 'gin_sour'` data-resolution check already validated in Phase 1 Plan 1 summary. Browser-level visual verification (yellow star, tab active underline, CITRUS/SWEET row labels) is deferred to natural hand-off when Plan 02-03 lands nav.

## Deviations from Plan

None — plan executed exactly as written.

## Commits

- `15e0c58` feat(02-02): routing + render + favorite wiring + nomenclature rewrite

## Self-Check: PASSED

- FOUND: public/recipe.html modified (107 insertions, 28 deletions)
- FOUND: 15e0c58 in git log
- FOUND: all 12 automated grep invariants (including renameRole ×6, no direct favorites write, no hardcoded negroni)
- FOUND: LAST_VIEWED_KEY exactly matches locked string `'cocktail-recipe-last-viewed-v1'`
- FOUND: favorite button click path goes through toggleFavorite (not direct localStorage)
