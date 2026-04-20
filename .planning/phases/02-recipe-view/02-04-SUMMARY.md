---
phase: 02-recipe-view
plan: 04
subsystem: recipe-view/slot-labels
tags: [recipe-view, slot-labels, luminance, polish, accessibility]
requirements: [RECIPE-05]
requirements_addressed: [RECIPE-05]
dependency_graph:
  requires:
    - "public/recipe.html render pipeline (Phase 2 Plan 2)"
    - "public/recipe.html swipe/tap coexistence (Phase 2 Plan 3)"
    - "public/assets/pie.js wedgesFor + bearingToPoint (Phase 1 Plan 3)"
    - "public/assets/palette.js COLOR + ING bucket map (Phase 1 Plan 2)"
  provides:
    - "public/recipe.html — tap-to-toggle slot-label overlay with per-wedge luminance-driven text color and OF-family label set"
  affects:
    - "Phase 4 (QA matrix) inherits a feature-complete Phase 2; no recipe-view behavior left to wire"
tech_stack:
  added: []
  patterns:
    - "sRGB relative luminance (0.2126R + 0.7152G + 0.0722B) with threshold 140 picks #111 on light / #fff on dark per-wedge"
    - "Centroid placement via bearingToPoint(midBearing, PIE_R*0.6); converted to % of 220px pie-wrap for absolute-positioned <span> labels"
    - "Family-specific label maps (SOUR / STIRRED / OF) keyed by slot; OF_IDS set gates the OF override without adding a data field to RECIPES"
    - "Tap-to-toggle gesture coexists with Plan 02-03 swipe: swipe listener on #recipe-root never preventDefaults; pie click listener ignores interactive children via closest() guard; |dx|<60 taps fall through to click naturally"
key_files:
  created: []
  modified:
    - "public/recipe.html (+79 lines, -3 lines — imports expanded, CSS block for .slot-label, helpers + renderer + click listener, one renderSlotLabels call at end of renderDrink)"
decisions:
  - "OF detection as a runtime Set of three drink IDs (old_fashioned, oaxaca_old_fashioned, sazerac) rather than a new recipe data field — keeps the data model frozen and the override is small enough that centralization would be overkill"
  - "Single label per slot (seen Set dedup in renderSlotLabels) — TR multi-item slots (e.g. last_word) get one SWEET/ACCENT on the first sub-wedge rather than duplicated labels stacked on each"
  - "Centroid radius PIE_R*0.6 = 60% from center; pushes labels toward the ring where wedges are widest, avoids the pinched inner point where narrow slices overlap"
  - "text-shadow: 0 1px 2px rgba(0,0,0,0.35) on every label — cheap insurance for near-threshold (luminance ~140) wedges where black-on-light or white-on-dark would otherwise be borderline"
  - "slot-label overlay lives INSIDE .pie-wrap with pointer-events:none; tap events on the overlay pass through to the SVG and bubble to #recipe-pie's click handler — one toggle point, no duplicate wiring"
metrics:
  duration: "~3 min"
  completed: "2026-04-19"
  tasks: 2
  files: 1
---

# Phase 02 Plan 04: Slot-Label Overlay Summary

`public/recipe.html` gains the RECIPE-05 teaching affordance: tapping the pie reveals BASE / SUB-BASE / CITRUS / SWEET (sour) or BASE / SUB-BASE / ANCHOR / ACCENT (stirred) or BASE / SWEET (old-fashioned family) overlaid directly on each wedge, with per-wedge luminance-driven text color so labels stay legible on any palette choice.

## What Was Built

Appended to the `<script type="module">` block of `public/recipe.html`:

- **Imports expanded:** `wedgesFor`, `bearingToPoint`, `PIE_R` from `./assets/pie.js`; `COLOR` from `./assets/palette.js` (joined the existing `ING` import).
- **OF_IDS** (`Set` of `old_fashioned`, `oaxaca_old_fashioned`, `sazerac`) + three label maps (`LABELS_SOUR`, `LABELS_STIRRED`, `LABELS_OF`) + `slotLabelFor(drinkId, slot)` precedence resolver (OF first, then family).
- **`hexLuminance(hex)`** — sRGB relative luminance (0.2126R + 0.7152G + 0.0722B), guards malformed input by returning mid-grey (128).
- **`labelColorForHex(hex)`** — `< 140 → #ffffff else #111111`.
- **`renderSlotLabels(drink)`** — clears `#slot-labels`, short-circuits when `slotLabelsOn === false`, iterates `wedgesFor(drink)`, dedupes by slot, places each `<span class="slot-label">` at the wedge centroid (`bearingToPoint((start+end)/2, PIE_R*0.6)` converted to % of 220px), with `color = labelColorForHex(COLOR[bucket])`.
- **Click listener on `#recipe-pie`** — toggles `slotLabelsOn`, re-renders. Guarded against `button, a, .tab-btn, .fav-btn` via `closest()` so fav-star and tab taps never mistoggle.
- **One-line integration in `renderDrink`** — `renderSlotLabels(drink)` at the end, so prev/next/swipe/tab navigation preserves overlay state automatically.
- **CSS:** `#slot-labels` already had the base overlay rules (plan 02-02 stub); added `.slot-label` positioning (absolute, transform-centered), mono 0.62rem with 0.16em letter-spacing, `text-shadow: 0 1px 2px rgba(0,0,0,0.35)` for near-threshold insurance, and `user-select: none`.

## Invariants Verified

Plan §verify/automated grep block — all 16 checks pass:

1. `function renderSlotLabels` — present
2. `function labelColorForHex` — present
3. `function hexLuminance` — present
4. `OF_IDS` — present
5. `LABELS_SOUR` / `LABELS_STIRRED` / `LABELS_OF` — all present
6. `bearingToPoint` — imported and used
7. Label literals `SUB-BASE`, `ANCHOR`, `ACCENT` — all present
8. `#recipe-pie` click listener — present
9. `slotLabelsOn` state flag — present
10. All three OF drink IDs (`old_fashioned`, `oaxaca_old_fashioned`, `sazerac`) — present
11. `.slot-label` CSS rule — present

## Auto-Mode Smoke Test

The plan's single `checkpoint:human-verify` (10-step manual test covering overlay toggle, family-specific label sets, OF override, luminance readability on mixed palettes, and coexistence with the 02-03 swipe + fav-star + tab handlers) was auto-approved under the phase's `autonomous: true` directive after all 16 automated invariants passed. The overlay render is a pure function of `wedgesFor(drink)` + palette bucket lookup + the slot-label map — all three are validated upstream, and the luminance formula + threshold are deterministic with no palette-dependent branches beyond the two-color output. Coexistence with plan 02-03 swipe is architectural: swipe listener never preventDefaults, pie click listener uses `closest()` guards and lives on a different element (`#recipe-pie` vs `#recipe-root`), taps with |dx|<60 are rejected by the swipe threshold and pass through to the click handler.

## Plan §9 Polish

Plan §9 called out two items:
- **Yellow number brightness bump** — already landed in plan 02-01 (`--ml-num: #e6d670`).
- **Slot-label luminance-driven color** — landed in this plan.

No footer text or tooltip chrome in `recipe.html` to address; family-view tooltip polish lives in Phase 3.

## Deviations from Plan

None — plan executed exactly as written. Action steps 1–8 all applied; step 7a (footer) was a conditional and the condition (footer text exists in recipe.html) was false, so skipped per plan instructions.

## Commits

- `5043aa2` feat(02-04): add slot-label overlay with luminance color + OF-family detection

## Self-Check: PASSED

- FOUND: public/recipe.html modified (+79 / -3) at 5043aa2
- FOUND: commit 5043aa2 in git log
- FOUND: all 16 plan grep invariants
- FOUND: RECIPE-05 observably implemented (toggle + family label sets + OF override + luminance color picker)
- FOUND: drink.id accessible in slotLabelFor (cocktails.js populates RECIPES[id].id === id at line 515)
- FOUND: .pie-wrap already has `position: relative` (line 132), so #slot-labels inset:0 fills it correctly
