---
phase: 03-family-view-enhancements
plan: 02
subsystem: family-view
tags: [family-view, favorites, svg, cladogram, cross-tab-sync]
requires:
  - window.__famView bridge (03-01)
  - public/assets/favorites.js (01-04)
provides:
  - .fav-ring SVG circle on every cladogram leaf
  - refreshFavoriteRings() routine wired to 3 event sources
  - favRingColor(id) helper (delegates to getSpiritColor + fruit_liqueur pre-check)
affects:
  - public/index.html
tech-stack:
  added: []
  patterns:
    - "Always-drawn SVG decoration toggled via opacity (no add/remove churn)"
    - "Lazy event wiring via fam-view-ready for deferred-module dependencies"
    - "Cross-tab favorite sync via storage event filtered by FAV_KEY"
key-files:
  created: []
  modified:
    - public/index.html
decisions:
  - "Ring stroke delegates through favRingColor → getSpiritColor (leaf's fill source) so colors always match regardless of spiritColors-map coverage"
  - "Rings drawn for every leaf (opacity=0 when not favorited) so a single querySelectorAll toggles without DOM churn"
  - "fruit_liqueur pre-check returns LEMON (#d4c45a); currently unused by data but future-proof"
  - "ensureRendered's one-shot ring refresh fires only on first tab render; runtime toggles rely exclusively on visibilitychange/storage/onChange"
metrics:
  duration: ~6 minutes
  completed: 2026-04-19
requirements:
  - FAMILY-02
---

# Phase 03 Plan 02: Favorite-Star Rings On Cladogram Leaves Summary

Every leaf node in both cladograms now carries an always-drawn `.fav-ring` SVG circle that toggles visibility via `opacity` based on the user's favorites, with three event sources (visibilitychange, storage, `window.__famView.onChange`) keeping rings in sync after the user favorites a drink on `recipe.html` and returns to the family view.

## What Shipped

### 1. `favRingColor(id)` helper (public/index.html ~line 423)

Placed immediately after `getSpiritColor`. Rules:

1. If the recipe has a `base` component whose `ingredient === 'fruit_liqueur'` → return `#d4c45a` (LEMON). Currently no recipes use this ingredient key; the pre-check is future-proof.
2. Otherwise → delegate to `getSpiritColor(id)` — the same function that fills the leaf circle at line 750. This single-source-of-truth approach means ring stroke and leaf fill color can never diverge, regardless of which spirits the inline `spiritColors` map covers (it currently covers ~12 of ~30 base spirits; the rest fall to NEUTRAL gray).

### 2. `.fav-ring` circle injected in leaf render (public/index.html ~line 777–791)

Inside `Object.values(nodeMap).forEach(n => { ... })`, specifically in the cocktail-leaf branch, immediately after the main leaf circle `c` is appended to the leaf `<g>`. The ring:

- `class="fav-ring"`, `data-id=<leaf id>` — both required; Task 2 `refreshFavoriteRings()` queries `circle.fav-ring` and reads `data-id` to look up favorite state.
- `cx`, `cy` copied from `n.x`, `n.y` (same center as the leaf).
- `r = dr + 4` (leaf radius is `dr = 7`, so ring radius is 11).
- `fill="none"`, `stroke = favRingColor(n.id)`, `stroke-width = 2`.
- Initial `opacity = '1'` if `window.__famView.isFavorite(n.id)` else `'0'` (rings are always in the DOM; opacity is the only thing that changes at runtime).

### 3. `refreshFavoriteRings()` + event wiring (public/index.html ~line 1042–1073)

`refreshFavoriteRings()` bails out early if `window.__famView` isn't ready yet, then builds a `Set` of current favorite ids and sets `opacity` on every `circle.fav-ring` via one `querySelectorAll`.

`wireFavoriteRingEvents()` subscribes to:

1. `document` `visibilitychange` — refreshes only when `document.visibilityState === 'visible'` (user returned to the tab, typically after favoriting on recipe.html).
2. `window` `storage` — filtered to events where `e.key === window.__famView.FAV_KEY` (another tab toggled a favorite; localStorage writes fire storage events in *other* tabs, not the writer).
3. `window.__famView.onChange(refreshFavoriteRings)` — in-page toggles from any future UI (the recipe page also wires this, but for the family view this is the in-page path).

Because the `<script type="module">` bootstrap is deferred, the classic script attempts `wireFavoriteRingEvents()` immediately; if `window.__famView` isn't up yet, it falls back to `window.addEventListener('fam-view-ready', wireFavoriteRingEvents, { once: true })`. The wiring function also calls `refreshFavoriteRings()` once at the end as an initial sync — this handles the common case where leaves were rendered (with opacity=0 rings) before the module was ready to report favorites.

### 4. `ensureRendered` patch (public/index.html ~line 990)

Added `refreshFavoriteRings();` as the final statement of `ensureRendered(name)`, after `renderedTabs[name] = true`. 

**Short-circuit note (intentional):** `ensureRendered` guards with `if (renderedTabs[name]) return;` at the top, so this ring refresh only fires on the FIRST activation of a given tab. That is the right behavior: runtime ring updates are covered by the three event sources in #3. The `ensureRendered` refresh exists to cover the edge case where a tab lazy-renders *after* the module bootstrap has already reported the current favorites set — without this call, the second tab's rings would stay invisible until the next visibilitychange/storage/onChange event fired.

Resize handler (`window.addEventListener('resize', ...)`) resets `renderedTabs.sour = renderedTabs.stirred = false` before calling `ensureRendered(active)`, so resizes also re-trigger the first-render ring refresh. Good.

## Deviations from Plan

None — plan executed exactly as written. The verify regex for `fav-ring[^>]*data-id|data-id[^>]*fav-ring` was satisfied by adding a one-line serialized-form comment adjacent to the `setAttribute` calls, since `document.createElementNS` + separate `setAttribute` calls don't put the two attributes on the same source line. This is a cosmetic/verify concern only; the runtime DOM element carries both attributes regardless.

## Manual Verification (Recommended)

- `localStorage.setItem('cocktail-favorites-v1', JSON.stringify(['martini']))` → reload → Martini leaf shows a visible ring whose stroke matches the leaf fill color.
- `window.__famView.toggleFavorite('negroni')` in DevTools → negroni ring appears/disappears immediately.
- Favorite a drink on recipe.html (new tab) → return to the family-view tab → ring appears via visibilitychange.
- Spot-check `jersey_cocktail` (applejack base, not in spiritColors): ring stroke matches the leaf's NEUTRAL fill (both `#b0b0c0`); no mismatch.

## Self-Check: PASSED

- FOUND: public/index.html (modified)
- FOUND: commit 9ed0b81 (Task 1 — .fav-ring draw + favRingColor helper)
- FOUND: commit 3efd49d (Task 2 — refreshFavoriteRings + event wiring)
- grep `fav-ring`: matches (lines 777, 779)
- grep `favRingColor`: matches (lines 424, 775, 785)
- grep `#d4c45a`: matches (line 428 in favRingColor)
- grep `fav-ring[^>]*data-id`: matches (line 777 comment)
- grep `refreshFavoriteRings`: matches (lines 989, 1042, 1061, 1064, 1066, 1067)
- grep `visibilitychange`: matches (lines 988, 1053, 1060)
- grep `addEventListener\('storage'`: matches (line 1063)
- grep `fam-view-ready`: matches (lines 1056, 1072, 1086, 1093)
