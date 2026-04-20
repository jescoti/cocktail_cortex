---
phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada
plan: 05
subsystem: recipe-view
tags: [commentary, content, conditional-render, qa]
requirements: [QA-15]
provides:
  - per-cocktail commentary rendered below recipe method
  - COMMENTARY map module at /assets/commentary.js
requires:
  - public/map/About-*.md prose (read-only source)
  - public/recipe.html renderDrink pipeline (post-05-02, 05-04)
affects:
  - public/recipe.html (CSS + markup + module import + renderDrink wiring)
tech-stack:
  added: []
  patterns: [ES module import, conditional DOM render via hidden attribute]
key-files:
  created:
    - public/assets/commentary.js
  modified:
    - public/recipe.html
decisions:
  - Omitted cocktails without substantive About-*.md prose (per SCOPE-NOTES.md) rather than writing net-new copy.
  - Used hidden attribute (vs. display:none inline) so the section collapses to zero height and is accessibility-friendly.
metrics:
  duration_minutes: ~7
  completed: 2026-04-20
  tasks: 2
  files_changed: 2
---

# Phase 05 Plan 05: Per-Cocktail Commentary Summary

Per-cocktail commentary block rendered below the recipe method, sourced exclusively from the four public/map/About-*.md files. 25 of 46 drinks received commentary; the rest are silently hidden.

## What Shipped

### 1. `public/assets/commentary.js` (new, 184 lines)

Exports `COMMENTARY` — a map keyed by `drink.id` (snake_case matching cocktails.js) → `{ paragraphs: string[] }`. 25 entries, each with 1–2 paragraphs of ~50–150 words extracted verbatim or lightly edited from About-COCKTAIL_NERD.md, About-CURIOUS.md, About-COCKTAIL_DATA_NERD.md, and About-DATA_NERD.md. Minor edits dropped cross-reference clauses ("see figure N", "in the viz above") for standalone readability; author voice and factual claims preserved.

### 2. `public/recipe.html` edits (4 surgical changes)

- **CSS** (~line 274): `#recipe-commentary` block — brand typography (DM Sans body, JetBrains Mono header), warm ink color (#c4b9a3), border-top separator, `[hidden]` display rule.
- **iPad @media block** (inside Plan 05-04's `768px–1180px` range): font bump to 16px, spacing boost.
- **Markup** (after `.method-row`): `<section id="recipe-commentary" hidden><div class="rc-header">NOTES</div><div class="rc-body"></div></section>`.
- **Module import + renderDrink wiring**: `import { COMMENTARY } from '/assets/commentary.js'` and conditional populate-or-hide block at the end of `renderDrink(id)` (after `renderSlotLabels`).

## Commentary Coverage

### Received commentary (25 drinks)

Sour family: daiquiri, margarita, aviation, corpse_reviver_2, last_word, paper_plane, gin_sour, whiskey_sour, gimlet, mezcal_sour, division_bell

Stirred family: manhattan, perfect_manhattan, rob_roy, martini, negroni, boulevardier, mezcal_negroni, brooklyn, black_manhattan, martinez, bijou, tuxedo, old_fashioned, sazerac

### Intentionally omitted (no usable About-*.md prose)

Per SCOPE-NOTES.md commentary rule — zero net-new copy, so cocktails without substantive mentions in the four About files are hidden cleanly (no empty gap below method row).

Sour family omitted: bees_knees, fitzgerald, white_lady, army_navy, southside, gold_rush, final_ward, sidecar, champs_elysees, tommys_margarita, naked_and_famous

Stirred family omitted: greenpoint, monte_carlo, vieux_carre, vancouver, fifty_fifty_martini, alaska, palmetto, bobby_burns, tipperary, oaxaca_old_fashioned

## Verification

- `test -f public/assets/commentary.js` → PASS
- `Object.keys(COMMENTARY).length` → 25 (well above ≥8 floor)
- Every entry is `{ paragraphs: string[] }` with ≥1 non-empty paragraph (all >10 chars)
- `grep -c "recipe-commentary" public/recipe.html` → 12 matches (CSS + markup + JS)
- `grep "import { COMMENTARY }" public/recipe.html` → 1 match
- `grep "entry.paragraphs" public/recipe.html` → 2 matches inside renderDrink
- Spot-check provenance: daiquiri "archetype for the sour template" traces to the repeated "archetype" framing in About files; boulevardier "boundary-dweller between bitter aperitivo territory and Manhattan-land" is verbatim from About-COCKTAIL_NERD.md; last_word "Zero wiggle room here — it's definitionally equal parts" is verbatim from About-COCKTAIL_NERD.md; division_bell "multi-intensity conflict" is verbatim from About-DATA_NERD.md.
- Cocktails confirmed absent from COMMENTARY: sidecar, champs_elysees, bees_knees, naked_and_famous, vieux_carre, tommys_margarita.

## Deviations from Plan

None — plan executed exactly as written. The planner's expected coverage floor (~12–18 entries) was comfortably exceeded at 25 because several additional cocktails (bijou, brooklyn, black_manhattan, martinez, rob_roy, tuxedo, mezcal_negroni, mezcal_sour, perfect_manhattan, gin_sour) had usable named mentions in the About files that supported 1-paragraph entries.

## Commits

- `57a53b9` — feat(05-05): add commentary.js module with 25 per-cocktail entries
- `c9daf01` — feat(05-05): wire commentary section into recipe view

## Self-Check: PASSED

- public/assets/commentary.js → FOUND
- public/recipe.html (modified) → FOUND
- Commit 57a53b9 → FOUND in git log
- Commit c9daf01 → FOUND in git log
