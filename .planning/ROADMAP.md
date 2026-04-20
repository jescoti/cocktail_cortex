# Roadmap — Cocktail Class Ship Milestone

**Milestone:** Ship cladogram + recipe view to cocktail-cartography.com for the cocktail class 2026-04-25/26.
**Authoritative design:** `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md`
**Stretch:** finish execution tonight (2026-04-19).
**Granularity:** coarse · **Phases:** 4

**Scope trim (2026-04-19):** Admin config page dropped. `viz/ingredient-pie/` on Fly staging continues to serve as the palette editor — saves an entire phase.

---

## Phase Overview

| # | Phase | Goal | Requirements | Depends on |
|---|-------|------|--------------|------------|
| 1 | Shared Asset Modules | Create `public/assets/` modules so all views share one source of truth; drop Paloma | ASSET-01..04, FAMILY-05 | — |
| 2 | Recipe View | Build portrait `public/recipe.html` with full interactions | RECIPE-01..08 | 1 |
| 3 | Family View Enhancements | Wire favorites + bottom nav + "See recipe" CTA into `public/index.html` | FAMILY-01..04 | 1 |
| 4 | Cleanup, QA & Deploy | Server redirect, accessibility audit, test matrix, Fly + DreamHost deploy | SHIP-01..07 | 2, 3 |

Phases 2 and 3 can run in parallel after Phase 1 lands.

---

## Phase Details

### Phase 1: Shared Asset Modules

**Goal:** Stand up `public/assets/{cocktails.js, palette.js, pie.js, favorites.js}` and align cladogram tree data to the 46-drink recipe set.

**Requirements:** ASSET-01, ASSET-02, ASSET-03, ASSET-04, FAMILY-05

**Scope:**
- Extract `sourTree` + `stirredTree` from `public/index.html` into `cocktails.js`; merge with `RECIPES` from `viz/ingredient-pie/recipe-page.html`; drop Paloma
- Port palette buckets, defaults, loader, and pie-icon helpers into `palette.js`
- Port `wedgesFor()` and SVG pie renderer into `pie.js`
- Implement `favorites.js` against `localStorage['cocktail-favorites-v1']` with `onChange` dispatching on both `storage` and in-page events
- Existing pages continue to work (no UI change yet)

**Success criteria:**
1. Each module imports and runs standalone in the browser
2. `orderedIds('sour')` and `orderedIds('stirred')` return depth-first leaf orders matching the cladogram
3. Paloma is absent from the cladogram rendered on `/`
4. Favorites API round-trips through localStorage across tabs via `storage` event

**Plans:** 4 plans

- [ ] 01-01-cocktails-module-PLAN.md — Merge tree + DRINKS into `public/assets/cocktails.js`; remove Paloma from both TREE.sour and inline sourTree in public/index.html (ASSET-01, FAMILY-05) — Wave 1
- [ ] 01-02-palette-module-PLAN.md — Port BUCKETS/ING/COLOR/loader/icon helpers into `public/assets/palette.js` (ASSET-02) — Wave 1
- [ ] 01-03-pie-module-PLAN.md — Port `wedgesFor` + `renderPie` (no event wiring) into `public/assets/pie.js`, importing COLOR/ING from palette.js (ASSET-03) — Wave 2 (depends on 01-02)
- [ ] 01-04-favorites-module-PLAN.md — `localStorage['cocktail-favorites-v1']` API with cross-tab (storage event) + same-tab (CustomEvent) dispatch (ASSET-04) — Wave 1

---

### Phase 2: Recipe View

**Goal:** Ship `public/recipe.html` — the single-cocktail portrait view used at the bar.

**Requirements:** RECIPE-01, RECIPE-02, RECIPE-03, RECIPE-04, RECIPE-05, RECIPE-06, RECIPE-07, RECIPE-08

**Scope:**
- Build top chrome (back · tabs · favorite), illustration area, recipe card, bottom nav (prev · family · next)
- URL params + last-viewed fallback; last-viewed write on every view
- Prev/next buttons + PointerEvent swipe in depth-first order
- Slot-label overlay toggle with per-slice luminance-based text color
- Nomenclature rewrite at render layer (sweetener→sweet, sour→citrus)
- Yellow brightness bump; Plan §9 spot fixes for text on colored bg

**Success criteria:**
1. `/recipe.html?id=negroni&family=stirred` renders Negroni's pie, ingredients (ml), method, garnish, and swap note
2. Swipe left/right and prev/next cycle through the family's drinks in tree order, wrapping at ends
3. Favorite toggle persists — refreshing the page preserves the star; family view reflects it after nav back
4. Slot labels appear/disappear on illustration-bg tap and pick readable color per slice
5. Tab switch lands on first drink of the new family

**Plans:** 4 plans

- [ ] 02-01-shell-PLAN.md — Static HTML shell + inline CSS + minimal ESM bootstrap that imports the four shared modules and renders one hardcoded drink (RECIPE-01) — Wave 1
- [ ] 02-02-routing-render-favorite-PLAN.md — URL-param routing + last-viewed fallback/write + favorite toggle via favorites.js + sour→citrus / sweetener→sweet render-layer rewrite (RECIPE-02, RECIPE-06, RECIPE-07, RECIPE-08) — Wave 2 (depends on 02-01)
- [ ] 02-03-navigation-PLAN.md — Prev/next buttons + PointerEvent horizontal swipe + tab-switch-to-first-of-family + history.replaceState URL sync (RECIPE-03, RECIPE-04) — Wave 3 (depends on 02-02)
- [ ] 02-04-slot-labels-polish-PLAN.md — Slot-label overlay on pie tap with per-slice luminance text color, OF-family label set, plan §9 polish close-out (RECIPE-05) — Wave 4 (depends on 02-03)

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

---

### Phase 4: Cleanup, QA & Deploy

**Goal:** Pass the Plan §10 test matrix and get the site live on DreamHost (while keeping the Fly palette editor working).

**Requirements:** SHIP-01, SHIP-02, SHIP-03, SHIP-04, SHIP-05, SHIP-06, SHIP-07

**Scope:**
- Update `server.js`: root `/` → `/index.html`; keep `/api/palette` so `viz/ingredient-pie/recipe-page.html` still works on Fly
- Verify root-relative asset paths, favicon, manifest
- Verify `/map/` still reachable by URL but not linked from UI on either view
- Plan §9 accessibility/contrast audit
- Plan §10 test matrix at 375 / 414 / 768 / 1280 on iOS Safari + Android Chrome
- `fly deploy` to staging; smoke test both the public family/recipe views AND the admin palette editor at `/viz/ingredient-pie/recipe-page.html`
- `./deploy.sh jessec1000 cocktail-cartography.com` (note: **domain as 2nd arg**, per memory)
- Verify live: `https://cocktail-cartography.com`; confirm JSON perms 644

**Success criteria:**
1. `https://cocktail-cartography.com` serves the new family view as homepage with no 404s or 403s
2. `https://cocktail-cartography.com/recipe.html?id=<any_id>&family=<fam>` renders correctly on iPhone Safari
3. `https://cocktail-cartography.com/map/` still loads (URL-only, no UI link)
4. `https://cocktail-cartography.fly.dev/viz/ingredient-pie/recipe-page.html` still loads on Fly and saves via `/api/palette`
5. Plan §10 test matrix passes on at least one iOS and one Android device

---

## Risk Register (tonight-deadline lens)

| Risk | Where it bites | Mitigation |
|------|----------------|-----------|
| Swipe/PointerEvent glitches on iOS Safari | Phase 2 | Buttons are the primary control; swipe is enhancement. Surface and ask before cutting. |
| rsync `--delete` wipes `/map/` | Phase 4 | `/map/` must live inside `public/map/` on DreamHost to survive; verify before deploy. |
| JSON 403s on DreamHost | Phase 4 | Run `chmod 644 cocktail-cartography.com/data/*.json` post-deploy if any data file 403s. |
| Shared-assets refactor breaks `viz/ingredient-pie/` on Fly | Phase 1 / 4 | `viz/ingredient-pie/` keeps its inline data; shared assets only feed `public/`. Do not rewire viz. |
| Late plan revision lands mid-execution | Any | User will land it before deploy; Phase 4 is the revision-absorption point. |

---

## Deferred (post-class)

- `public/config.html` admin config on the public site
- Search / filter on family view
- Clustering/map view redesign + re-link from UI
- Cross-device favorites sync
- Social sharing of favorites
- Print-optimized recipe view

---

*Last updated: 2026-04-19 after scope trim (4 phases, config page deferred)*
