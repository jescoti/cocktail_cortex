---
phase: 01-shared-asset-modules
plan: 01
subsystem: shared-modules
tags: [data, modules, cocktail-data]
requires: []
provides: [TREE, RECIPES, orderedIds, meta, familyOf, DEFAULT_UNIT_ML]
affects: [public/index.html]
tech_stack:
  added: []
  patterns: [ES modules, data-only module, cached tree walker]
key_files:
  created:
    - public/assets/cocktails.js
  modified:
    - public/index.html
decisions:
  - Old Fashioned family drinks (old_fashioned, oaxaca_old_fashioned, sazerac) normalized to family:'stirred' since they live under the stirred tree; this keeps familyOf() aligned with TREE lookup keys.
  - Recipe entries augmented with an `.id` field after construction so RECIPES[id].id === id.
  - Orphaned paloma entry in the inline recipes JSON of public/index.html was also removed (not just the tree node), to satisfy the acceptance criterion `grep -c paloma public/index.html === 0` and avoid dead data.
metrics:
  duration_minutes: ~8
  completed: 2026-04-19
---

# Phase 01 Plan 01: Cocktails Module Summary

Shared drink-data ES module consolidating the cladogram trees (sourTree + stirredTree from public/index.html) with the 46-drink recipe set (DRINKS array from viz/ingredient-pie/recipe-page.html) into a single authoritative source at `public/assets/cocktails.js`. Paloma pruned from both trees.

## Artifacts

- **public/assets/cocktails.js** — 552 lines. Exports: `TREE` (sour+stirred root nodes), `RECIPES` (46 entries keyed by snake_case drink id), `orderedIds(family)`, `meta(id)`, `familyOf(id)`, `DEFAULT_UNIT_ML`.
- **public/index.html** — paloma leaf removed from inline `sourTree` (line 459) and orphaned `paloma` entry removed from inline recipes JSON (line 322). Net: -1 line.

## Invariants Verified

```
  OK   recipe count is 46
  OK   sour first is gin_sour
  OK   stirred first is manhattan
  OK   paloma absent from sour
  OK   every sour leaf has a recipe
  OK   every stirred leaf has a recipe
  OK   familyOf gin_sour is sour
  OK   familyOf negroni is stirred
  OK   meta negroni has name          (Negroni)
  OK   meta negroni has swap          ('maraschino → Campari')
  OK   meta unknown is null
  OK   sour length 22
  OK   stirred length 24
```

- `orderedIds('sour')` (22): gin_sour, bees_knees, fitzgerald, white_lady, aviation, corpse_reviver_2, army_navy, gimlet, southside, last_word, whiskey_sour, gold_rush, final_ward, paper_plane, sidecar, champs_elysees, daiquiri, tommys_margarita, margarita, mezcal_sour, naked_and_famous, division_bell
- `orderedIds('stirred')` (24): manhattan, perfect_manhattan, brooklyn, black_manhattan, greenpoint, monte_carlo, vieux_carre, martinez, vancouver, bijou, negroni, boulevardier, mezcal_negroni, martini, fifty_fifty_martini, tuxedo, alaska, palmetto, rob_roy, bobby_burns, tipperary, old_fashioned, oaxaca_old_fashioned, sazerac
- `grep -c paloma public/index.html` → 0
- `grep -c paloma public/assets/cocktails.js` → 0

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Consistency] Removed orphaned paloma entry from inline recipes JSON in public/index.html**
- **Found during:** Task 2 verification
- **Issue:** After removing the paloma node from `sourTree`, `grep -c paloma public/index.html` returned 1, not 0 — the paloma recipe was still present in the inline `recipes` dictionary (line 322) used for tooltip rendering.
- **Fix:** Removed the paloma entry from the recipes JSON. The entry was orphaned (no tree node references it), so it was dead data.
- **Files modified:** public/index.html
- **Commit:** cb20cba

Otherwise plan executed as written.

## Ingredient/Shape Fidelity

DRINKS entries copied verbatim (names, slots, externals, garnish, method, note, unit_ml). The only transformations:
- Rekeyed array-of-objects (keyed by `.key`) into an object (key becomes RECIPES key; `.key` field dropped since the id is already the key).
- `family` lowercased (`'Sour'` → `'sour'`, `'Stirred'` → `'stirred'`).
- `'Old Fashioned'` family normalized to `'stirred'` (documented decision above).
- Added `.id` field on each recipe (post-construction loop).

All unicode preserved: `→`, `é` (Champs-Élysées), `é`/`è` (Bénédictine), `è` (Vieux Carré), `&` (Naked & Famous).

## Provenance Cross-Check

- sourTree/stirredTree in cocktails.js match lines 412-522 of public/index.html (pre-edit), with paloma leaf removed.
- RECIPES 46 entries match the DRINKS array in viz/ingredient-pie/recipe-page.html (lines 448-853). Count confirmed via `awk '/^const DRINKS = \[/,/^\];/' | grep -c "key:'"` → 46. All 46 keys present.
- viz/ingredient-pie/recipe-page.html was not modified (verified per constraint).

## Self-Check: PASSED

- FOUND: public/assets/cocktails.js
- FOUND: public/index.html (modified)
- FOUND commit: 167c743 (feat(01-01): add shared cocktails.js module)
- FOUND commit: cb20cba (fix(01-01): remove Paloma from sourTree and orphaned recipes entry)
