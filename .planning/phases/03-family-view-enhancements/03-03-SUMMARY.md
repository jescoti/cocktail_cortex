---
phase: 03-family-view-enhancements
plan: 03
subsystem: family-view
tags: [family-view, bottom-nav, favorites-sheet, resume, navigation]
requires:
  - window.__famView bridge (03-01)
  - public/assets/favorites.js (01-04)
  - public/assets/cocktails.js (01-01)
  - localStorage["cocktail-recipe-last-viewed-v1"] (phase 02)
provides:
  - Document-body-level bottom-nav with RECIPES resume button + ★ chip
  - Favorites bottom sheet overlay with row navigation, clear-all, live refresh
affects:
  - public/index.html
tech-stack:
  added: []
  patterns:
    - "Document-body-sibling bottom-nav (not per-tab) — single instance serves both family tabs"
    - "Resume-or-fallback navigation: validated last-viewed id → active-family's first ordered drink"
    - "Always-in-DOM sheet toggled via `hidden` + slide-up transform for smooth transitions"
    - "Sheet subscribes to favorites.onChange only while open; unsubscribes on close"
key-files:
  created: []
  modified:
    - public/index.html
decisions:
  - "Bottom-nav injected between #legend and .site-footer (document-body siblings) — .tree-container is per-family, would duplicate"
  - "Active-family detection reads .tab-btn.active dataset.tab (lowercase 'sour' / 'stirred')"
  - "Last-viewed id is validated against fv.RECIPES[last] before use — stale/deleted ids fall through to active-family fallback"
  - "Clear-all confirm() prompt includes pluralized count for clarity (e.g., 'Clear all 3 favorites?')"
  - "favRingColor(id) reused for sheet row dots (same color source as leaf rings); prettyName(id) reused from existing classic script"
  - "Sheet rows use innerHTML with template literal — values are known recipe ids, not user input, so no XSS concern"
metrics:
  duration: ~5 minutes
  completed: 2026-04-19
requirements:
  - FAMILY-03
  - FAMILY-04
---

# Phase 03 Plan 03: Bottom-Nav + Favorites Bottom Sheet Summary

A document-body-level bottom-nav bar now sits between the legend and the site footer in `public/index.html`, offering a `RECIPES` resume button and a ★ chip that opens a full-width bottom sheet listing the user's favorited drinks. Row taps navigate to `recipe.html?id=…&family=…`; a Clear all button gated by `confirm()` empties the favorites set.

## What Shipped

### Task 1 — Bottom-nav + RECIPES resume (commit `36b52a4`)

**DOM (injected between `<div class="legend-bar" id="legend">` and `<div class="site-footer">`):**
```html
<nav class="bottom-nav" id="bottomNav">
  <button type="button" class="bn-btn bn-recipes" id="bnRecipes">RECIPES</button>
  <button type="button" class="bn-chip bn-fav-chip" id="bnFavChip" aria-label="Open favorites">★</button>
  <div class="bn-spacer" aria-hidden="true"></div>
</nav>
```

This is a sibling of `.legend-bar` and `.site-footer`, **not** a child of any `.tree-container` (the per-tab SVG wrappers under `.family-section`). Verified: `grep -c '<nav class="bottom-nav"'` returns `1` — exactly one instance in the DOM, regardless of which tab is active.

**CSS:** `.bottom-nav` (flex bar, dark border-top), `.bn-btn`/`.bn-chip` (consistent button styling with hover), `.bn-spacer` (80px right-slot reserve).

**RECIPES handler logic:**
1. Read `localStorage['cocktail-recipe-last-viewed-v1']`.
2. If valid id (exists in `window.__famView.RECIPES`) → use it + derive family via `fv.familyOf(id)`.
3. Else → read active family from `document.querySelector('.tab-btn.active')?.dataset.tab` (confirmed lowercase: `sour` or `stirred`), use `fv.orderedIds(fam)[0]`.
4. Navigate to `recipe.html?id=<id>&family=<fam>`.

### Task 2 — Favorites bottom sheet (commit `5ed0d2f`)

**DOM (injected before `</body>`, after the module script):**
```html
<div class="fav-sheet-overlay" id="favSheetOverlay" hidden></div>
<aside class="fav-sheet" id="favSheet" hidden aria-hidden="true">
  <header class="fav-sheet-head">
    <h3>Favorites</h3>
    <button type="button" class="fav-sheet-close" id="favSheetClose" aria-label="Close">✕</button>
  </header>
  <ul class="fav-sheet-list" id="favSheetList"></ul>
  <footer class="fav-sheet-foot">
    <button type="button" class="fav-clear-btn" id="favClearBtn">Clear all</button>
  </footer>
</aside>
```

**CSS:** Fixed overlay (`z-index: 90`) + fixed aside (`z-index: 91`) anchored to `bottom: 0`, `max-height: 70vh`, starting at `translateY(100%)` and sliding in with `.open` class. Row dots reuse `favRingColor(id)` for color consistency with the leaf rings from 03-02.

**Handlers:**
- `openFavSheet()`: un-hides overlay + sheet, `requestAnimationFrame`s the `.open` class for clean slide-up, calls `renderFavSheet()`, subscribes to `fv.onChange` (stores unsub in `favSheetUnsub`).
- `closeFavSheet()`: removes `.open` class, re-hides after 200ms (matches transition), calls the stored unsub.
- `renderFavSheet()`: rebuilds list from `fv.getFavorites()`. Empty-state `<li class="fav-empty">` with "No favorites yet — star a drink to save it" when empty. Each row has a colored dot (`favRingColor(id)`), name (`prettyName(id)`), and navigates to `recipe.html?id=…&family=…` on click (family via `fv.familyOf(id) || ''`).
- `favClearBtn` handler: early-returns if 0 favorites, otherwise `confirm(`Clear all ${n} favorite${n === 1 ? '' : 's'}?`)` — only calls `fv.clearFavorites()` on OK. Eagerly re-renders (onChange also fires, but eager paint feels more responsive).

## Active-Family Detection — Confirmed

`document.querySelector('.tab-btn.active')?.dataset.tab` returns `'sour'` or `'stirred'` (lowercase) — matches the values `fv.orderedIds(fam)` expects.

## prettyName / favRingColor Interop — No Adjustments Needed

- `prettyName(key)` signature in classic script (line 433) takes a recipe id and returns a display name; dropped in directly.
- `favRingColor(id)` (line 424, from 03-02) returns a color string; dropped in directly as the dot background. Both rely only on the classic-script scope and the `recipes` const — neither touches `window.__famView`, so they work synchronously without any module-readiness concerns.

## Placement Rationale

Per plan instructions and the verified DOM layout (`public/index.html` lines 320–329 before edits): `.tree-container` appears **twice** in the document — once inside `#sour-tree`'s `.family-section` and once inside `#stirred-tree`'s. Injecting the bottom-nav into either container (or as a child of `.tree-container`) would either (a) duplicate the nav (once per family) or (b) hide it inside the inactive tab. The document-body sibling placement between `#legend` and `.site-footer` avoids both issues — one nav, always visible.

## Deviations from Plan

None — plan executed exactly as written. Task-split commits achieved via stash + restore between atomic commits (a workflow detail, not a plan deviation).

## Manual Verification (Recommended)

- Clear `localStorage['cocktail-recipe-last-viewed-v1']` → click RECIPES → lands on first sour drink (Margarita, most likely, depending on `orderedIds('sour')[0]`).
- Set `localStorage.setItem('cocktail-recipe-last-viewed-v1', 'negroni')` → click RECIPES → lands on `recipe.html?id=negroni&family=stirred`.
- Click ★ chip → sheet slides up → shows rows with colored dots → tap "Negroni" → navigates to recipe page.
- With zero favorites → click ★ → sheet shows empty-state message.
- With favorites → click Clear all → `confirm('Clear all N favorites?')` dialog → OK → sheet re-renders to empty state.
- With sheet open, run `window.__famView.toggleFavorite('manhattan')` in DevTools → row appears/disappears immediately via onChange subscription.

## Self-Check: PASSED

- FOUND: public/index.html (modified)
- FOUND: commit 36b52a4 (Task 1 — bottom-nav + RECIPES)
- FOUND: commit 5ed0d2f (Task 2 — favorites sheet)
- grep `bottom-nav`: matches (CSS + nav element)
- grep `bnRecipes`: matches (handler + DOM)
- grep `RECIPES`: matches (button label + module import chain)
- grep `cocktail-recipe-last-viewed-v1`: matches (LAST_KEY constant)
- grep `orderedIds`: matches (fallback logic)
- grep `clearFavorites`: matches (Clear all handler)
- grep `confirm(`: matches (clear-all gate)
- grep `renderFavSheet`: matches (render + open + clear-all eager)
- grep `No favorites yet`: matches (empty-state text)
- grep `fav-sheet`: matches (overlay + aside + CSS)
- Structural check: `<nav class="bottom-nav">` appears exactly once, between `<div class="legend-bar">` and `<div class="site-footer">` (byte offsets 12314 < 12357 < 12643)
- Syntax check: classic `<script>` block parses cleanly via `new Function(...)`
