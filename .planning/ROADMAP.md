---
title: Cocktail Cartography Roadmap
version: 0.2
updated: 2026-04-19
---

# Cocktail Cartography Roadmap

Split the "Cocktail Cartography — Phase Roadmap" plan into executable phases. Each phase has a clear goal, requirement IDs, and success criteria. Phases 2 and 3 can run in parallel after Phase 1.

## Phase Map

| # | Phase | Goal | Requirements | Depends on |
|---|-------|------|--------------|------------|
| 1 | Shared Asset Modules | Create `public/assets/` modules so all views share one source of truth; drop Paloma | ASSET-01..04, FAMILY-05 | — |
| 2 | Recipe View | Build portrait `public/recipe.html` with full interactions | RECIPE-01..08 | 1 |
| 3 | Family View Enhancements | Wire favorites + bottom nav + "See recipe" CTA into `public/index.html` | FAMILY-01..04 | 1 |
| 4 | Cleanup, QA & Deploy | Server redirect, accessibility audit, test matrix, Fly + DreamHost deploy | SHIP-01..07 | 2, 3 |

Phases 2 and 3 can run in parallel after Phase 1 lands.

---

### Phase 1: Shared Asset Modules

**Goal:** Stand up `public/assets/{cocktails.js, palette.js, pie.js, favorites.js}` and align cladogram tree data to the 46-drink recipe set.

**Requirements:** ASSET-01, ASSET-02, ASSET-03, ASSET-04, FAMILY-05

**Scope:**
- Extract `sourTree` + `stirredTree` from `public/index.html` into `cocktails.js`; merge with `RECIPES` from `viz/ingredient-pie/recipe-page.html`; drop Paloma
- Port palette (`BUCKETS`, `ING`, `COLOR`, overrides loader, icon helpers) into `palette.js`
- Port pie wedge math + SVG renderer into `pie.js` (no event wiring)
- Create `favorites.js` — single source of truth for `localStorage['cocktail-favorites-v1']`

**Success criteria:**
1. All three view files (index.html, recipe.html, viz/ingredient-pie/recipe-page.html) can import from `public/assets/` with zero duplicated data
2. Running the existing cladogram on `public/index.html` still works (backwards compatible)
3. Paloma is removed from both TREE.sour and any inline tree in public/index.html (recipe data already lacks it)
4. Favorites API supports storage events + same-tab updates via onChange

**Plans:** 4 plans

- [ ] 01-01-cocktails-module-PLAN.md — Merge tree + DRINKS into `public/assets/cocktails.js`; remove Paloma from both TREE.sour and inline sourTree in public/index.html (ASSET-01, FAMILY-05) — Wave 1
- [ ] 01-02-palette-module-PLAN.md — Port BUCKETS/ING/COLOR/loader/icon helpers into `public/assets/palette.js` (ASSET-02) — Wave 1
- [ ] 01-03-pie-module-PLAN.md — Port `wedgesFor` + `renderPie` (no event wiring) into `public/assets/pie.js`, importing COLOR/ING from palette.js (ASSET-03) — Wave 2 (depends on 01-02)
- [ ] 01-04-favorites-module-PLAN.md — `localStorage['cocktail-favorites-v1']` API with cross-tab (storage event) + same-tab (CustomEvent) dispatch (ASSET-04) — Wave 1

---

### Phase 2: Recipe View

**Goal:** Ship the portrait recipe view at `public/recipe.html` as the primary drink-detail surface.

**Requirements:** RECIPE-01, RECIPE-02, RECIPE-03, RECIPE-04, RECIPE-05, RECIPE-06, RECIPE-07, RECIPE-08

**Scope:**
- Portrait layout: header, pie + swatches, spec sheet, garnish line, favorite toggle, prev/next, palette editor affordance
- Reads `?id=<id>&family=<fam>` from URL; writes `localStorage['cocktail-recipe-last-viewed-v1']` on every view
- Imports cocktails.js, palette.js, pie.js, favorites.js

**Success criteria:**
1. Recipe page renders the full 46-drink set correctly
2. Favorite toggle persists via favorites.js
3. Prev/Next navigates within `orderedIds(family)` cycle
4. Last-viewed key updated on load

**Plans:** (previously planned)

---

### Phase 3: Family View Enhancements

**Goal:** Add the bar-UX entry points and favorites surface on top of the existing cladogram at `public/index.html`.

**Requirements:** FAMILY-01, FAMILY-02, FAMILY-03, FAMILY-04

**Scope:**
- Leaf tooltip adds "See recipe →" button wired to `recipe.html`
- Star rings on favorited leaves, re-rendered on `storage` + `visibilitychange`
- Bottom nav: RECIPES button (resumes last-viewed via localStorage), Favorites bottom sheet (list + nav + clear-all)
- Branch-node tooltips unchanged

**Success criteria:**
1. Tapping any leaf tooltip's "See recipe →" navigates to the correct URL with active tab preserved
2. Toggling a favorite on one page updates star rings on the cladogram when the user returns
3. RECIPES button resumes last-viewed; if none, lands on the first drink of the active family
4. Favorites sheet shows exactly the favorited drinks and "Clear all" requires confirmation

**Plans:** 3 plans

- [ ] 03-01-PLAN.md — Module bootstrap + pinned-tooltip "See recipe →" button (FAMILY-01) — Wave 1
- [ ] 03-02-PLAN.md — Favorite rings on leaves with visibilitychange + storage + onChange refresh (FAMILY-02) — Wave 2 (depends on 03-01)
- [ ] 03-03-PLAN.md — Bottom nav (RECIPES resume button) + Favorites bottom sheet with clear-all confirm (FAMILY-03, FAMILY-04) — Wave 3 (depends on 03-02)

### Phase 5: QA fixes: cladogram spacing, iOS Safari rendering, recipe readability, styling rebrand, cocktail commentary

**Goal:** Close QA findings from `viz/ingredient-pie/qa.md` — fix cladogram branch layout (Tommys→Margarita, equal angular spacing across generations), resolve iOS Safari viewport clipping + off-screen recipe, improve readability (recipe subtitle, SOUR/category labels), rebrand Recipes/Favorites styling, fix favorites-sheet X hit target, add family-page star, lay out iPad recipe view correctly, wire commentary below recipe from existing About-*.md content (gracefully omit if missing), remove dead elements (palette key legend, swap hint, swipe gestures).
**Requirements**: TBD (scope-driven phase; see `viz/ingredient-pie/qa.md` + `05-qa-fixes-…/SCOPE-NOTES.md`)
**Depends on:** Phase 4
**Plans:** 5 plans

Plans:
- [ ] 05-01-PLAN.md — Cladogram: equal angular leaf spacing, fix Tommys→Margarita branch, remove palette-key legend, iOS Safari viewBox fit, star-on-tooltip family-page favoriting — Wave 1
- [ ] 05-02-PLAN.md — Recipe view core: remove swap-hint + swipe gestures, bump #recipe-family + tab-btn contrast, tighten+center recipe card grid, iOS Safari viewport fit — Wave 1
- [ ] 05-03-PLAN.md — Chrome rebrand: bottom-nav + favorites sheet to brand palette; ≥44×44 fav-sheet-close — Wave 2
- [ ] 05-04-PLAN.md — iPad layout: @media 768-1180px scales pie/type/main + floats bottom-nav band off the bottom edge — Wave 3
- [ ] 05-05-PLAN.md — Commentary: extract per-cocktail prose from About-*.md into public/assets/commentary.js + conditional render below recipe — Wave 4

---

### Phase 4: Cleanup, QA & Deploy

**Goal:** Pass the Plan §10 test matrix and get the site live on DreamHost (while keeping the Fly palette editor working).

**Requirements:** SHIP-01, SHIP-02, SHIP-03, SHIP-04, SHIP-05, SHIP-06, SHIP-07

**Plans:** 5 plans

- [ ] 04-01-server-paths-manifest-PLAN.md — server.js root redirect + recipe.html asset path normalization + manifest/favicon verify (SHIP-01, SHIP-02) — Wave 1
- [ ] 04-02-a11y-map-unlink-PLAN.md — index.html color bumps (.site-footer, .tt-ml) + strip /map/ UI anchors + verify luminance picker in recipe.html (SHIP-03, SHIP-07) — Wave 1
- [ ] 04-03-qa-test-matrix-PLAN.md — Execute Plan §10 test matrix on real devices + DevTools; log pass/fail per row (SHIP-04) — Wave 2 (depends on 01, 02)
- [ ] 04-04-deploy-fly-staging-PLAN.md — fly deploy + Fly smoke test (redirect, palette editor, /api/palette) (SHIP-05) — Wave 3 (depends on 03)
- [ ] 04-05-deploy-dreamhost-prod-PLAN.md — ./deploy.sh to DreamHost + 644 perms + live smoke + /map URL-reachable check (SHIP-06, SHIP-07) — Wave 4 (depends on 04)
