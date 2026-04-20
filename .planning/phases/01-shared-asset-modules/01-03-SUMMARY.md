---
phase: 01-shared-asset-modules
plan: 03
subsystem: ui
tags: [pie, geometry, svg, modules, es-modules]

# Dependency graph
requires:
  - phase: 01-shared-asset-modules
    provides: palette.js (COLOR map + ING ingredient metadata)
provides:
  - public/assets/pie.js ES module exporting PIE_CX, PIE_CY, PIE_R, bearingToPoint, wedgePath, wedgesFor, renderPie, DEFAULT_UNIT_ML
  - Pure-geometry wedge resolver matching recipe-page.html behavior verbatim (gin_sour → 3 wedges; last_word → 5 wedges)
  - Side-effect-free SVG pie renderer with data-ing/data-slot/data-bucket attrs for consumer event delegation
affects: [02-recipe-view, 03-admin-palette-editor]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pure module boundary: pie.js imports only from palette.js; DEFAULT_UNIT_ML defined locally to stay decoupled from cocktails.js"
    - "Renderer returns DOM, never wires events: consumers attach listeners via delegation on data-* attrs"

key-files:
  created:
    - public/assets/pie.js
  modified: []

key-decisions:
  - "Define DEFAULT_UNIT_ML locally in pie.js (not import from cocktails.js) to keep pie.js dependency-free of drink data"
  - "Strip all event listeners (showTooltip/hideTooltip/moveTooltip/setFilter/openPopover) from renderPie — consumers attach their own via data-* selectors"
  - "Copy bearing-convention comment block verbatim — it is the only documentation of the slot→bearing math"

patterns-established:
  - "Geometry primitives as named exports (PIE_CX/PIE_CY/PIE_R, bearingToPoint, wedgePath) so consumers can compose their own overlays (label placement, hit-test, etc.)"
  - "Verification via a node DOM shim that stubs createElementNS — keeps pure-geometry modules testable without a headless browser"

requirements-completed: [ASSET-03]

# Metrics
duration: ~5min
completed: 2026-04-20
---

# Phase 01 Plan 03: Pie Module Summary

**Shared pie geometry (wedgesFor) and event-free SVG renderer (renderPie) ported verbatim from viz/ingredient-pie/recipe-page.html into public/assets/pie.js.**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-04-20T06:30Z (approx)
- **Completed:** 2026-04-20T06:32:01Z
- **Tasks:** 1
- **Files modified:** 1 (1 created)

## Accomplishments
- `public/assets/pie.js` (146 lines) exports the full geometry surface: `PIE_CX`, `PIE_CY`, `PIE_R`, `bearingToPoint`, `wedgePath`, `wedgesFor`, `renderPie`, `DEFAULT_UNIT_ML`.
- `wedgesFor` output matches source behavior for gin_sour (3 wedges: BL span 180, TL ending at 360, TR starting at 0) and last_word (5 wedges: BL, BR starting at 90, TL, 2× TR).
- `renderPie` produces a pure SVG subtree (viewBox `0 0 220 220`, `.pie-guide` circle, one `.pie-slice` path per wedge) with `data-ing` / `data-slot` / `data-bucket` — no event listeners, so consumers own tooltip/popover/filter UX.

## Task Commits

1. **Task 1: Create public/assets/pie.js** — `3f8d0fc` (feat)

## Files Created/Modified
- `public/assets/pie.js` — geometry primitives + wedgesFor resolver + event-free renderPie. Imports `COLOR` and `ING` from `./palette.js`.

## Decisions Made
- **Local `DEFAULT_UNIT_ML`** rather than importing from cocktails.js — pie.js stays agnostic of drink data schema, only depends on palette for color lookup.
- **No event wiring in renderPie** — this is the single semantic change from the source. The module is a pure DOM-factory; consumers (recipe-page.html keeps its own copy; Phase 2 recipe.html and the admin palette editor will attach listeners via `svg.addEventListener('mouseenter', e => … , true)` or delegation on the `data-*` attrs).
- **Preserved the 12-line bearing-convention comment block verbatim** (lines ~33–44 of pie.js) — it's the authoritative spec for the slot→bearing geometry and was explicitly called out as load-bearing by the plan.

## Deviations from Plan

None — plan executed exactly as written. The verbatim ports from `recipe-page.html` included the source's exact variable names (`sweep` rather than `span` in `wedgePath`) and its guard clauses (`sweep < 0.05` / `sweep > 359.99`), which differ cosmetically from the plan's illustrative snippets; the plan's `<context>` block explicitly says to "copy verbatim" from the source file, so the source wins.

## Issues Encountered
- Shell escaping of `!` broke the inline node `-e` verify harness. Moved the verification script to `/tmp/claude/verify-pie.mjs` and ran it from there — all 13 invariants pass.

## Verification

DOM-shim node script at `/tmp/claude/verify-pie.mjs`:

```
  OK   PIE_CX = 110
  OK   PIE_R = 100
  OK   bearingToPoint(0) ~ [110,10]
  OK   bearingToPoint(90) ~ [210,110]
  OK   gin_sour 3 wedges
  OK   gin_sour bl span 180
  OK   gin_sour tl ends at 360
  OK   gin_sour tr starts at 0
  OK   last_word 5 wedges
  OK   last_word br starts at 90
  OK   renderPie returns svg
  OK   renderPie viewBox
  OK   renderPie guide + 3 paths
```

`viz/ingredient-pie/` is untouched (`git status` shows only `public/assets/pie.js` as added). `grep -E "showTooltip|hideTooltip|setFilter|openPopover|moveTooltip" public/assets/pie.js` returns no matches — no page-specific event wiring leaked in.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness
- Phase 2 (recipe-view) and Phase 3 (admin palette editor) can both import from `/assets/pie.js` to render identical wedge geometry with the live palette.
- The exported geometry primitives (`PIE_CX/CY/R`, `bearingToPoint`, `wedgePath`) are available for downstream consumers that need to place slot labels or hit-test outside the wedge itself.

## Self-Check: PASSED

- FOUND: public/assets/pie.js
- FOUND commit: 3f8d0fc

---
*Phase: 01-shared-asset-modules*
*Completed: 2026-04-20*
