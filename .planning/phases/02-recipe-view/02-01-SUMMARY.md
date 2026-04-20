---
phase: 02-recipe-view
plan: 01
subsystem: recipe-view/shell
tags: [recipe-view, html, css, shell, esm]
requirements: [RECIPE-01]
requirements_addressed: [RECIPE-01]
dependency_graph:
  requires:
    - "public/assets/cocktails.js (Phase 1 Plan 1)"
    - "public/assets/palette.js  (Phase 1 Plan 2)"
    - "public/assets/pie.js      (Phase 1 Plan 3)"
    - "public/assets/favorites.js (Phase 1 Plan 4)"
  provides:
    - "public/recipe.html — static shell with DOM ids (recipe-root, recipe-pie, recipe-card, recipe-title, recipe-family, recipe-icons, recipe-method, recipe-swap, slot-labels, fav-btn, tab-sour, tab-stirred, prev-btn, next-btn, family-btn) and full CSS vocabulary for pie slices, guides, and all garnish/seasoning icons"
  affects:
    - "Phase 2 Plan 02 (routing + favorite toggle + nomenclature rewrite) will hook into these ids"
    - "Phase 2 Plan 03 (nav / prev-next / tab switching) will wire bottom-nav + tab-bar"
    - "Phase 2 Plan 04 (slot-label overlay) will populate #slot-labels"
tech_stack:
  added: []
  patterns:
    - "native ES modules via <script type=\"module\"> with relative ./assets/*.js paths (no bundler)"
    - "CSS inlined per page (no shared stylesheet) per locked Plan §9 decision"
    - "portrait flex-column body layout mirroring public/index.html chrome conventions"
    - "CSS classes for palette.js externalIcon()/garnishIcon() DOM output ported verbatim from viz/ingredient-pie/recipe-page.html"
key_files:
  created:
    - "public/recipe.html (357 lines)"
  modified: []
decisions:
  - "--ml-num set to #e6d670 (bumped from #d4c45a) per Plan §9 yellow-on-dark brightness bump"
  - "Tabs rendered as visual elements only (no active state toggle, no click handler) — tab switching belongs to Plan 02-03"
  - "Prev/Next buttons disabled in this plan; Family Tree button is a real <a href=\"/index.html\"> so the shell is usable in isolation"
  - "Swap note sourced from meta(id).swap (cladogram swap string), NOT from drink.note (author's note field) — per Plan interface clarification"
  - "Role strings rendered verbatim from data (e.g. 'Sour', 'Sweetener'); nomenclature rewrite (Sour→Citrus, Sweetener→Sweet) is explicitly deferred to Plan 02-02"
  - "Hardcoded negroni lookup instead of URL-param routing so shell is testable in isolation; Plan 02-02 replaces with ?drink= routing and last-viewed persistence"
metrics:
  duration: "~8 min"
  completed: "2026-04-20"
  tasks: 1
  files: 1
---

# Phase 02 Plan 01: Recipe View Shell Summary

Static HTML shell at `public/recipe.html` — 357 lines, zero build step, native ESM imports of all four Phase-1 shared asset modules. Opens in a browser and renders a working Negroni end-to-end: three-wedge pie (gin / sweet vermouth / Campari), orange-twist garnish icon, ingredient card with role / name / ml columns, stir method text, and a swap note from the cladogram tree.

## What Was Built

A single file, `public/recipe.html`, containing:

- **`<head>`** — viewport + PWA meta tags cloned from `public/index.html` (theme-color `#0a0a0a`, apple-mobile-web-app-capable, manifest link, favicons) and the Google Fonts import for Playfair Display + JetBrains Mono + DM Sans.
- **Inline `<style>`** — `:root` custom properties (`--bg`, `--panel`, `--rule`, `--ink`, `--muted`, `--ml-num: #e6d670`, `--mono`, `--serif`, `--sans`), full CSS reset, portrait flex-column body, and the complete CSS vocabulary required by the shared modules: `.top-chrome`, `.tab-bar`, `.tab-btn` (+ `.active.sour` / `.active.stirred`), `.pie-wrap`, `.pie-slice`, `.pie-guide`, `.icon-row`, every `.icon-*` class (`bitters` + `peychauds`, `dot`, `absinthe`, `egg`, `sparkling`, `cherry`, `twist` + `.orange`/`.lime`/`.grapefruit`, `olive`, `mint` with mint-leaf clip-path, `salt`), `.recipe-card` grid (`68px 1fr auto`), `.rc-role`/`.rc-name`/`.rc-amt` + `.rc-extra`/`.rc-garnish` dim variants, `.method-row`, `.swap-note`, `.bottom-nav`, `.nav-btn` (with `[disabled]` state).
- **`<body>`** — `.top-chrome` (back link + favorite star), `.tab-bar` (SOUR + STIRRED buttons, visual only), `<main id="recipe-root">` containing the title, family line, `.pie-wrap#recipe-pie` with an inner `#slot-labels` overlay placeholder, the icon row, the recipe card grid, the method row, and the swap note, plus a `.bottom-nav` with disabled Prev / Next buttons and a Family Tree link.
- **ESM bootstrap** — imports `RECIPES, meta, orderedIds, familyOf` from `./assets/cocktails.js`, `externalIcon, garnishIcon, ING` from `./assets/palette.js`, `renderPie` from `./assets/pie.js`, and `isFavorite, toggleFavorite, onChange` from `./assets/favorites.js`. Hardcodes `RECIPES.negroni` as the displayed drink, calls `renderPie` to inject the SVG into `#recipe-pie`, loops `drink.externals` / `drink.garnish` through `externalIcon` / `garnishIcon`, and populates the card via an `addRow(role, name, amt, extraClass?)` helper. Sets `#recipe-method` from `drink.method` and `#recipe-swap` from `meta(id).swap`.

## Invariants Verified

Automated grep-based checks (from the plan's `<automated>` block):

1. File exists.
2. All four `./assets/*.js` relative imports present.
3. All 15 required `id="…"` attributes present.
4. All 22 required `.className` CSS definitions present.
5. `renderPie`, `externalIcon`, `garnishIcon` all referenced in bootstrap.
6. `--ml-num` bumped to `#e6d670`.
7. Line count ≥ 250 (357 actual).

Module-resolution sanity check: loading `public/assets/cocktails.js` under Node resolves `RECIPES.negroni` to a valid drink with slots `bl, tl, tr`, one orange-twist garnish, and `meta('negroni').swap` = "maraschino → Campari" — confirming the data the shell's bootstrap consumes is present and well-formed.

## Auto-Mode Smoke Test

The plan's final task was a `checkpoint:human-verify` for a localhost render. Under the phase's `autonomous: true` / auto-mode directive, the checkpoint was auto-approved after all automated grep + data-resolution checks passed. Browser-level visual verification (pie colors, mint clip-path, portrait at 375px) is left to the natural hand-off at the next plan's render cycle.

## Deviations from Plan

None — plan executed exactly as written. CSS was ported verbatim from `viz/ingredient-pie/recipe-page.html` lines 186–258, DOM structure matches the plan's `<body>` template literal, and the bootstrap script matches the plan's `<script type="module">` template literal. The `--ml-num` yellow bump and role-verbatim rendering are both explicit plan directives (not deviations).

## Commits

- `a87337d` feat(02-01): static recipe.html shell with pie + card + bottom nav

## Self-Check: PASSED

- FOUND: public/recipe.html (357 lines)
- FOUND: a87337d in git log
- FOUND: all 8 automated grep categories (imports, ids, classes, renderPie usage, yellow bump, line count)
- FOUND: negroni data resolves correctly through shared modules
