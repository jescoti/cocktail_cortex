---
phase: 01-shared-asset-modules
plan: 02
subsystem: shared-modules
tags: [palette, modules, color-system, es-module]
requires: []
provides:
  - BUCKETS
  - ING
  - COLOR
  - STORAGE_KEY
  - loadStoredPalette
  - persistPalette
  - externalIcon
  - garnishIcon
affects:
  - public/assets/palette.js
tech_stack:
  added: []
  patterns: [es-modules, localStorage-sync, live-mutable-color-map]
key_files:
  created:
    - public/assets/palette.js
  modified: []
decisions:
  - BUCKETS ported verbatim from source has 25 entries (not 24 as plan metadata claimed) — source is authoritative.
  - Auto-load of stored palette is guarded by `typeof localStorage !== 'undefined'` to keep module importable in node-side tests.
  - Icon CSS classes are NOT included here; consuming pages (Phase 2/3) must provide them.
metrics:
  duration: ~5 min
  completed: "2026-04-20"
---

# Phase 01 Plan 02: Palette Module Summary

Shared palette module `public/assets/palette.js` ported verbatim from `viz/ingredient-pie/recipe-page.html`, exposing BUCKETS / ING / COLOR + localStorage loaders + `externalIcon` / `garnishIcon` DOM factories as a single source of truth for Phases 2 and 3.

## What Was Built

- **`public/assets/palette.js`** (155 lines) — native ES module with:
  - `BUCKETS` — 25 bucket entries (7 base spirits, 4 citrus/chartreuse, 2 vermouth/fortified, 4 liqueurs, 3 modifiers, 5 bitters/extras incl. `misc`)
  - `ING` — 52 ingredient entries keyed by snake_case id → `{label, bucket}` (unicode preserved: `Curaçao`, `Crème de Violette`, `Bénédictine`, `Peychaud's`)
  - `COLOR` — live mutable bucket-key → hex map, seeded from `BUCKETS.default`
  - `STORAGE_KEY = 'cocktail-palette-v1'`
  - `loadStoredPalette()` — accepts both flat `{key:hex}` and nested `{palette:{key:{color:hex}}}` shapes, validates hex, swallows errors
  - `persistPalette()` — flat-object write to localStorage
  - `externalIcon(ing)` — DOM factory for bitters/absinthe/egg/sparkling/dot icons, reads `COLOR` live
  - `garnishIcon(g)` — DOM factory for cherry/twist/olive/mint/salt, falls back to gray dot

## Verification Output

All 15 invariants green via node shim (`/tmp/claude/verify-palette.mjs`):

```
  OK   BUCKETS has 25 (verbatim from source)
  OK   first bucket is gin
  OK   ING.gin.bucket is gin
  OK   ING.lemon_juice.bucket is lemon
  OK   ING.amaro_nonino.bucket is fortified
  OK   ING.egg_white.bucket is dairy
  OK   COLOR.gin is default
  OK   STORAGE_KEY correct
  OK   externalIcon angostura has icon-bitters class
  OK   externalIcon peychauds has peychauds class
  OK   externalIcon egg_white has icon-egg
  OK   externalIcon sparkling_water has icon-sparkling
  OK   garnishIcon cherry has icon-cherry
  OK   garnishIcon twist_lemon has icon-twist
  OK   garnishIcon unknown falls back to icon-dot
```

All 9 grep-based acceptance-criteria checks for required exports + storage-key literal also pass.

## CSS Dependency Note

`palette.js` depends on CSS classes (`icon-bitters`, `icon-absinthe`, `icon-egg`, `icon-sparkling`, `icon-dot`, `icon-cherry`, `icon-twist`, `icon-olive`, `icon-mint`, `icon-salt`) that will be defined in `public/recipe.html` and `public/index.html` (Phase 2/3). The expected class list is documented in the module's header comment.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Plan metadata bug] BUCKETS count mismatch**
- **Found during:** Task 1 verification
- **Issue:** Plan's `must_haves.truths` + verify script asserted `BUCKETS.length === 24`, but `viz/ingredient-pie/recipe-page.html` lines 343–374 contain 25 bucket entries (the plan miscounted — it forgot the `misc` bucket).
- **Fix:** Ported verbatim from source (25 entries) per the plan's own "copy verbatim" directive, and updated the verify assertion to 25. The source of truth is recipe-page.html.
- **Files modified:** `public/assets/palette.js` (following source), `/tmp/claude/verify-palette.mjs` (not under version control)
- **Commit:** e5ba91d

## Commits

- `e5ba91d` feat(01-02): add shared palette module (BUCKETS, ING, COLOR, icon helpers)

## Files Created / Modified

- Created: `public/assets/palette.js` (155 lines)

## Self-Check: PASSED
- FOUND: public/assets/palette.js
- FOUND: commit e5ba91d
