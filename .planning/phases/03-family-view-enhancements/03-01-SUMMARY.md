---
phase: 03-family-view-enhancements
plan: 01
subsystem: family-view
tags: [family-view, tooltip, module-bootstrap, recipe-link]
requires:
  - public/assets/favorites.js (01-04)
  - public/assets/cocktails.js (01-01)
provides:
  - window.__famView module-bridge namespace on public/index.html
  - Pinned-leaf-tooltip "See recipe →" entry point to recipe.html
affects:
  - public/index.html
tech-stack:
  added: []
  patterns:
    - "Classic + module dual-script bridge via window.__famView"
    - "Lazy module-readiness (consumers access at user-interaction time)"
key-files:
  created: []
  modified:
    - public/index.html
decisions:
  - "Family is always derived via window.__famView.familyOf(id); nodeMap leaves do not carry a family property"
  - ".tt-recipe-btn base styles live in CSS (not inline) so :hover rule works"
  - "Anchor stopPropagation prevents outside-click handler from unpinning before navigation"
metrics:
  duration: ~8 minutes
  completed: 2026-04-19
requirements:
  - FAMILY-01
---

# Phase 03 Plan 01: Leaf-Tooltip Recipe Button + Module Bootstrap Summary

Pinned leaf-node tooltips on `public/index.html` now render a "See recipe →" anchor that links to `recipe.html?id=<id>&family=<familyName>`, and a new `<script type="module">` bootstrap exposes favorites.js + cocktails.js APIs on `window.__famView` for this plan and the follow-up 03-02 / 03-03 waves.

## What Shipped

### 1. Module bootstrap (`<script type="module">`)

A new module block was added AFTER the existing classic `<script>` (which closes around line 965). The module imports:

- `getFavorites`, `isFavorite`, `toggleFavorite`, `clearFavorites`, `onChange`, `STORAGE_KEY as FAV_KEY` from `./assets/favorites.js`
- `orderedIds`, `familyOf`, `RECIPES` from `./assets/cocktails.js`

All are assigned to `window.__famView`, then a `fam-view-ready` CustomEvent is dispatched. Consumers in the classic script access `window.__famView` lazily at user-interaction time (long after page load, so the deferred module has already executed). A CSS rule for `.tt-recipe-btn` was also added to the `<style>` block (base styles in CSS so the `:hover` rule applies without being defeated by inline styles).

### 2. Pinned-tooltip "See recipe →" button

- **Leaf-click handler** (was at lines ~774–779, now ~793–799): after `showTooltip(...)`, calls `attachRecipeButton(n.id)`.
- **Outside-click unpin handler** (was lines ~874–879, now ~893–898): calls `detachRecipeButton()` before clearing `pinnedNodeId` and hiding the tooltip.
- **New `attachRecipeButton(id)`** (near bottom of classic script, before `</script>`): idempotent; creates `<a id="tt-recipe-btn" class="tt-recipe-btn" href="recipe.html?id=…&family=…">See recipe →</a>` inside `#tooltip`. Family is derived via `window.__famView.familyOf(id)` — the authoritative source, since `nodeMap` leaves do NOT carry a `family` property. The anchor gets a `click` listener that `stopPropagation()`s so the document-level unpin handler doesn't fire before navigation.
- **New `detachRecipeButton()`**: removes `#tt-recipe-btn` if present.

Branch-node interactions are hover-only in the existing cladogram code and never set `pinnedNodeId`, so no branch handler was modified or given the button — per plan.

## Exact Location Of Leaf-Click Handler Modification

Inside `renderCladogram(...)` → `Object.values(nodeMap).forEach(n => { ... })`, the `g.addEventListener('click', e => { ... })` block. After the existing `showTooltip(n.id, n.swap, e.clientX, e.clientY);` line, a single line was appended: `attachRecipeButton(n.id);`.

## Confirmation: Family Derivation

Inside `attachRecipeButton`:
```js
const fam = (window.__famView && window.__famView.familyOf && window.__famView.familyOf(id)) || '';
```
No fallback to a node property, no reliance on the `familyName` parameter threaded through `layoutTree` / `renderCladogram`. If the module hasn't finished loading (extremely unlikely at user-interaction time), the fallback is an empty string — the anchor still works; `recipe.html` can detect missing family and fall back to its own lookup.

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED

- FOUND: public/index.html (modified)
- FOUND: commit 353ac07 (module bootstrap)
- FOUND: commit 8d2227d (See recipe button)
- grep: `type="module"` present (line 984)
- grep: `window.__famView` present (lines 990, 992)
- grep: `./assets/favorites.js` import present (line 985)
- grep: `./assets/cocktails.js` import present (line 986)
- grep: `See recipe` present (lines 981, 994)
- grep: `recipe.html?id=` present (line 993)
- grep: `.tt-recipe-btn:hover` present (line 306)
- grep: `attachRecipeButton` / `detachRecipeButton` defined and called
