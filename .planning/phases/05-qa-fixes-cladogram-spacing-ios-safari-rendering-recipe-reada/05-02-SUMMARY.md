---
phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada
plan: 02
subsystem: recipe-view
tags: [recipe-view, readability, ios-safari, swipe-removal, typography, wcag-aa]
requires: []
provides:
  - "Recipe view fits iPhone SE 375px viewport"
  - "Subtitle + inactive tab color pass WCAG AA"
  - "Recipe card grid is intrinsically-sized, centered"
  - "No swap-hint DOM/code"
  - "No swipe gesture handlers"
affects:
  - public/recipe.html
tech-stack:
  added:
    - "CSS aspect-ratio (pie-wrap)"
    - "CSS dvh unit (body min-height iOS fallback)"
  patterns:
    - "grid-template-columns: max-content ×3 for intrinsic-width recipe rows"
    - "html/body overflow-x: hidden to suppress iOS rubber-band clipping"
key-files:
  modified:
    - public/recipe.html
decisions:
  - "Dropped meta() import from cocktails.js — only swap-hint used it; grep-confirmed zero other call sites in recipe.html."
  - "Used text-align: end (not right) on .rc-role/.rc-amt for logical-writing-mode correctness."
  - "Kept 100vh as the first body min-height declaration with 100dvh override — browsers that don't support dvh fall back cleanly."
metrics:
  duration: ~12m
  tasks: 5
  commits: 5
  completed: 2026-04-20
---

# Phase 5 Plan 02: Recipe View Core Summary

Five atomic fixes to public/recipe.html closing QA findings 5/6/7/8/10/11: removed the orphan "swap:" hint, deleted all swipe gesture code, bumped subtitle + inactive tab color to WCAG AA, tightened the recipe card grid with intrinsic max-content sizing and centered it under the pie, and made the layout fit iPhone-class viewports on iOS Safari (aspect-ratio pie, dvh body height, overflow-x:hidden guard).

## Tasks Completed

| # | Task | Commit |
|---|------|--------|
| 1 | Remove swap-hint (CSS + DOM + populate code + meta import) | 2566504 |
| 2 | Delete all swipe gesture code (constants, state, 3 listeners) | 3fddda2 |
| 3 | Bump #recipe-family (9→11px, #7a7268→#a89e8c) + .tab-btn (#5a5650→#8a8078) | b368fd3 |
| 4 | Recipe card: max-content×3 cols, column-gap 8px, margin auto+center; main padding 20→16px | ef4ebb7 |
| 5 | .pie-wrap elastic with aspect-ratio 1/1; body 100dvh; html/body overflow-x:hidden | bda6a66 |

## Verification Results

All acceptance criteria grep-verified:

- `grep -nE "swap-note|recipe-swap|swapEl|swipe|SWIPE_|swipeStart|swipeTarget" public/recipe.html` → zero matches
- `font-size: 11px` present on #recipe-family (line 122)
- `#a89e8c` present (line 125)
- `color: #8a8078` present on .tab-btn (line 91)
- `grid-template-columns: max-content max-content max-content` present (line 230)
- `aspect-ratio: 1 / 1` present (line 136)
- `100dvh` present (line 37)
- `padding: 16px 16px 24px` present on main#recipe-root

## Deviations from Plan

None — plan executed exactly as written. Task 1's safety check confirmed `meta()` was only called on the swap-hint line, so the import was dropped as the plan's conditional allowed.

## Known Stubs

None introduced.

## Contrast Math

- #recipe-family: `#a89e8c` on `#0a0a0a` ≈ 5.8:1 (passes WCAG AA normal text ≥4.5:1)
- .tab-btn inactive: `#8a8078` on `#0a0a0a` ≈ 4.9:1 (passes AA; active tabs get explicit green/orange on top as cue)

## Self-Check: PASSED

- File exists: public/recipe.html — FOUND
- Commits exist:
  - 2566504 — FOUND
  - 3fddda2 — FOUND
  - b368fd3 — FOUND
  - ef4ebb7 — FOUND
  - bda6a66 — FOUND
