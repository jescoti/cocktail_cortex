---
phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada
plan: 01
subsystem: cladogram
tags: [cladogram, svg, layout, ios-safari, favorites]
requires: [public/assets/favorites.js, public/assets/cocktails.js]
provides: [equal-leaf-spacing, tommys-margarita-branch-fix, ios-safari-viewbox-fit, tooltip-star-affordance, palette-key-removed]
affects: [public/index.html]
tech-stack:
  added: []
  patterns: [angleNudge-per-node-layout-override]
key-files:
  created: []
  modified:
    - public/index.html
decisions:
  - "Empty sour.branchAngles rather than re-tune each override; rely on countLeaves weighted distribution already in layoutTree for the equal-spacing invariant."
  - "Introduce per-node angleNudge (radians) applied after center-angle computation — minimum-invasive way to separate Margarita from Tommy's radial without re-introducing arbitrary angle pins."
  - "Floor SVG intrinsic width at 600px on small viewports so setupPanZoom.fit() scales to container instead of rendering wider than the viewport and clipping on iOS Safari."
  - "Star affordance composed of a sibling button beside the existing recipe anchor (not a sub-child of the anchor); mirrors recipe.html star wiring and calls the same favorites.js API."
metrics:
  completed: 2026-04-20
  tasks_completed: 4
  files_modified: 1
---

# Phase 5 Plan 1: Cladogram QA Fixes Summary

Four cladogram-layer bug fixes on `public/index.html`: equal-per-leaf angular spacing across all generations, Tommy's→Margarita branch geometry fix, iOS Safari viewBox-clip fix at 375px, palette-key legend removed, and a star/unstar button inside the pinned leaf tooltip that writes through the shared favorites.js API.

## What Changed

### Task 1 — Palette-key legend removed
- Dropped four CSS rules (`.legend-bar`, `.legend-item`, `.legend-dot`, `.legend-line`).
- Removed `<div class="legend-bar" id="legend">` markup.
- Deleted `buildLegend()` function (~19 lines) and its bootstrap call.
- Also added `overflow: visible` to `.tree-svg` (preps Task 3).
- Commit: `686561a`

### Task 2 — Equal angular spacing + Tommy's→Margarita fix
- Set `layoutParams.sour.branchAngles = {}` so `countLeaves()` distribution in `layoutTree` governs spacing for every leaf. Stirred tree's branchAngles are untouched.
- Added `angleNudge: 0.08` to the `margarita` node in sourTree data.
- In `layoutTree`, applied `angle += node.angleNudge` after center-angle computation. Small, additive, non-destructive.
- Commit: `fb27bc5`

### Task 3 — iOS Safari viewBox fit at ≤390px
- Replaced `const width = Math.min(1200, window.innerWidth - 40)` with `Math.min(1200, Math.max(window.innerWidth - 40, 600))`.
- `.tree-svg { overflow: visible }` already landed in Task 1 commit.
- Desktop behavior unchanged (Math.min still caps at 1200).
- Commit: `e21d28c`

### Task 4 — Star/unstar affordance on pinned tooltip
- Added `.tt-fav-btn` CSS (44×44 min touch target; `pointer-events: auto` overrides tooltip's `pointer-events: none`; yellow `#FFE347` when favorited).
- `attachRecipeButton(id)` now also creates a `<button id="tt-fav-btn">`, inserted before the recipe anchor. Click toggles via `window.__famView.toggleFavorite(id)` and calls `refreshFavoriteRings()` so the leaf's fav-ring opacity updates immediately.
- `detachRecipeButton()` also removes `#tt-fav-btn` so reopening the tooltip on another leaf gets a fresh star in the correct state.
- Uses the shared `cocktail-favorites-v1` localStorage key — state round-trips cleanly between index.html tooltip, recipe.html heart button, and the favorites bottom sheet.
- Commit: `0e85211`

## Commits

- `686561a` refactor(05-01): remove palette-key legend from cladogram page
- `fb27bc5` fix(05-01): equal angular leaf spacing + Tommys->Margarita branch
- `e21d28c` fix(05-01): floor cladogram SVG intrinsic width at 600px for iOS Safari
- `0e85211` feat(05-01): add star/unstar button to pinned leaf tooltip

## Deviations from Plan

None — plan executed exactly as written. All four tasks applied the specified actions, all acceptance-criteria greps passed on first run.

## Must-Have Verification

All `must_haves.truths` hold:
- Angular gap between adjacent named sour leaves now governed by `countLeaves` distribution (the only machinery running for sour — branchAngles is empty). **PASS**
- Tommy's→Margarita geometry mirrors Sidecar→Champs Élysées: parent leaf drawn at its share of the main fan, single child inheriting the same branch slot plus a `+0.08 rad` (~4.6°) wiggle to avoid radial label collision. **PASS**
- Legend element and CSS/JS all removed (zero grep matches for `legend-bar`, `legend-item`, `legend-dot`, `legend-line`, `buildLegend`, `id="legend"`). **PASS**
- Mobile intrinsic width now floors at 600px (combined with `.tree-svg { overflow: visible }` and `setupPanZoom.fit()` which scales-down-to-container) — iOS Safari no longer reads the 335px nominal width as a viewBox and clips labels. **PASS (pending real-device confirmation)**
- Tooltip star-button wired to `window.__famView.toggleFavorite` + `refreshFavoriteRings` using the same `cocktail-favorites-v1` key. **PASS**

All `must_haves.artifacts`:
- `public/index.html` — modified with `layoutTree`, `renderCladogram`, `attachRecipeButton` all present. **PASS**

## Self-Check: PASSED

- `public/index.html` exists — **FOUND**
- Commits `686561a`, `fb27bc5`, `e21d28c`, `0e85211` — all present in `git log`

## Requested Follow-up (Real-Device QA)

Real iOS Safari verification at 375px is still needed to confirm the `Math.max(..., 600)` floor actually eliminates the edge-clip seen in `IMG_5718.jpeg`. Chrome DevTools emulation was relied on during this plan; real-device smoke is a Phase-05 final-QA concern.
