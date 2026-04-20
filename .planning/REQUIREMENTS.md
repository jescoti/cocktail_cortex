# Requirements — v1 (Cocktail Class Ship)

**Milestone goal:** Ship the recipe-view + family-view site to cocktail-cartography.com in time for the cocktail class weekend of 2026-04-25/26. Authoritative design doc: `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md`.

---

## v1 Requirements

### Shared Assets (ASSET)

- [ ] **ASSET-01**: Shared drink data module at `public/assets/cocktails.js` exposes `TREE`, `RECIPES`, `orderedIds(family)`, `meta(id)`, `familyOf(id)` — Paloma removed from tree
- [ ] **ASSET-02**: Shared palette module at `public/assets/palette.js` exposes buckets, defaults, loader (with localStorage override), and pie-icon helpers (bitters, cherry, mint, twist, egg, sparkling)
- [ ] **ASSET-03**: Shared pie geometry module at `public/assets/pie.js` exposes `wedgesFor()` and an SVG pie renderer
- [ ] **ASSET-04**: Shared favorites module at `public/assets/favorites.js` exposes `getFavorites`, `isFavorite`, `toggleFavorite`, `clearFavorites`, `onChange` against `localStorage['cocktail-favorites-v1']`

### Recipe View (RECIPE)

- [ ] **RECIPE-01**: `public/recipe.html` renders a single cocktail in portrait layout: top chrome (back · tabs · favorite), pie illustration, recipe card (ingredients w/ ml, method, garnish, swap note), bottom nav
- [ ] **RECIPE-02**: URL params `?id=<drink_id>&family=<sour|stirred>` drive the render; missing params fall back to last-viewed then first-drink-in-sour
- [ ] **RECIPE-03**: Prev/next buttons AND horizontal swipe (PointerEvent) cycle through drinks in depth-first tree order within the current family
- [ ] **RECIPE-04**: Tabs (Sour · Stirred) switch families and land on the first drink of the new family
- [ ] **RECIPE-05**: Tapping the illustration background toggles slot-label overlays (sour → BASE/CITRUS/SWEET/SUB-BASE; stirred → BASE/ANCHOR/ACCENT; OF → BASE/SWEET); labels pick black/white by slice luminance
- [ ] **RECIPE-06**: Top-right ★ toggles favorite state (via `favorites.js`) and reflects current state
- [ ] **RECIPE-07**: Last-viewed drink id is persisted to localStorage on every view
- [ ] **RECIPE-08**: Nomenclature rewrite applied at render layer only: "sweetener" → "sweet", "sour" → "citrus" (storage keys unchanged)

### Family View (FAMILY)

- [ ] **FAMILY-01**: Leaf-node tooltip includes a "See recipe →" button that navigates to `recipe.html?id=<id>&family=<fam>`; branch-node tooltips unchanged
- [ ] **FAMILY-02**: Favorited leaves render a star ring (`fruit_liqueur` yellow); view re-renders on `visibilitychange` and `storage` events
- [ ] **FAMILY-03**: Bottom nav: left "RECIPES" button jumps to `recipe.html` (resumes last-viewed), center ★ chip opens a Favorites bottom sheet
- [ ] **FAMILY-04**: Favorites bottom sheet lists favorited drinks; tap a row → recipe; "Clear all" with confirmation
- [ ] **FAMILY-05**: Paloma removed from `sourTree` data

### Admin Config (CONFIG)

- [ ] **CONFIG-01**: `public/config.html` exposes the 46-cocktail grid with pie illustrations, palette swatch bar, click-to-edit color editor, click-to-filter, and slot-label preview toggle
- [ ] **CONFIG-02**: Feature-detect `/api/palette` via HEAD: if present (Fly staging) show "Save to server"; if absent (DreamHost) show "Export palette JSON" instead
- [ ] **CONFIG-03**: Re-pathed imports point at `/assets/cocktails.js`, `/assets/palette.js`, `/assets/pie.js`
- [ ] **CONFIG-04**: Page reachable only by direct URL at `/config` — no UI entry anywhere on the site

### Cleanup & Deploy (SHIP)

- [ ] **SHIP-01**: `viz/ingredient-pie/recipe-page.html` and `demo.html` archived to `archive/viz-ingredient-pie-2026-04-19/` with a README pointing to `public/config.html`
- [ ] **SHIP-02**: `server.js` root route redirects to `/index.html`; `/api/palette` retained for Fly staging
- [ ] **SHIP-03**: All asset paths root-relative (`/assets/…`); favicon + manifest validate
- [ ] **SHIP-04**: Accessibility/contrast audit complete per Plan §9 (body text, ml numeric, footer bumps; per-slice label luminance)
- [ ] **SHIP-05**: Manual test matrix from Plan §10 passes at 375 / 414 / 768 / 1280 widths on iOS Safari and Android Chrome
- [ ] **SHIP-06**: Deployed to Fly staging and smoke-tested
- [ ] **SHIP-07**: Deployed to DreamHost via `./deploy.sh jessec1000 cocktail-cartography.com`; live site verified; JSON file perms 644
- [ ] **SHIP-08**: `/map/` remains reachable by URL but has no link from any UI surface

---

## Deferred (post-class / v2)

- Multi-language support
- Social sharing of favorites
- Print-optimized recipe view
- Cross-device favorites sync
- Clustering/map view redesign and re-link

## Out of Scope

- Search / filter by ingredient on family view — deferred to post-class
- Seasonal / drink-of-the-day logic — not needed for class
- Paloma pie-model rework — parked; drop from data instead
- Removing `/map/` entirely — keep URL-reachable per user directive

---

## Traceability

| Requirement | Phase |
|---|---|
| ASSET-01..04 | Phase 1 |
| FAMILY-05 (Paloma drop) | Phase 1 |
| RECIPE-01..08 | Phase 2 |
| FAMILY-01..04 | Phase 3 |
| CONFIG-01..04 | Phase 4 |
| SHIP-01..08 | Phase 5 |
