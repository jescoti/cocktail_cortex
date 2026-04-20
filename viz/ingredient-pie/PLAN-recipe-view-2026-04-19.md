# Plan — Single-Cocktail Recipe View + Full Navigation

**Date:** 2026-04-19
**Status:** Approved — ready to execute
**Scope:** Build the full public site layout: family view (primary), recipe view (secondary), config page (admin). Retire the `viz/ingredient-pie/` staging path. Target deploy: DreamHost (`cocktail-cartography.com`). Fly.io staging optional/secondary.

---

## 1. Locked decisions

| # | Question | Decision |
|---|---|---|
| 1 | Where does the app live? | **Promote to `public/`**. Retire `viz/ingredient-pie/` as a staging path. |
| 2 | OF family placement | **Folded under Stirred tab** (already lives there as `_of` branch of `stirredTree`). No third tab. |
| 3 | Favorites persistence | **localStorage only.** No server endpoint. |
| 4 | Config page entry | **Direct URL only** — `/config` (served from `public/config.html`). No link in the UI, no gesture. |
| 5 | Drink-set alignment | **Drop Paloma** from cladogram to match the demo's 46 drinks. |
| 6 | Default landing page | Family view (cladogram). |
| 7 | Leaf tap behavior | Keep tooltip-with-pin on leaf tap; tooltip gains a **"See recipe →"** button for leaf nodes that navigates to `recipe.html`. Branch nodes unchanged. |
| 8 | Palette persistence in prod | **Bake defaults into `public/assets/palette.js`.** Admin tunes via `config.html` (local or Fly staging), exports JSON, pastes into `palette.js`, commits. localStorage still overrides per-visitor. |
| 9 | CSS strategy | **Inline per page.** Matches current `public/index.html` convention. No shared stylesheet (no FOUC, zero extra request). |

---

## 2. Target file layout

```
public/
├── index.html          ← family view (cladogram, tabs, bottom nav, favorites)
├── recipe.html         ← single-cocktail portrait view
├── config.html         ← admin grid + palette editor (migrated from recipe-page.html)
├── assets/
│   ├── cocktails.js    ← shared drink data: tree + recipes (46 drinks)
│   ├── palette.js      ← palette buckets, defaults, loaders, pie-icon helpers
│   ├── pie.js          ← wedgesFor() geometry + SVG pie render
│   └── favorites.js    ← localStorage favorites API
├── data/…              ← existing, untouched
├── map/…               ← existing, untouched
└── (existing icons, manifest, privacy/terms)
```

**Deprecated / archived:**
- `viz/ingredient-pie/recipe-page.html` → content migrates to `public/config.html`; original moves to `archive/viz-ingredient-pie-2026-04-19/`.
- `viz/ingredient-pie/demo.html` → palette editor functionality folds into `config.html`; original archived alongside.
- Root `server.js`, `Dockerfile`, `fly.toml`, `package.json` — kept for Fly staging. Update `server.js` root redirect: `/viz/ingredient-pie/recipe-page.html` → `/index.html`.

**DreamHost deploy surface:** static `public/` directory. No Node server in prod. `/api/palette` only exists on Fly staging.

---

## 3. Information architecture

### 3.1 Family view (`public/index.html`) — primary

Inherits current cladogram wholesale. Additions:

1. **Top tab bar** — already exists (Sour · Stirred). Keep.
2. **Leaf tap** — tooltip-with-pin stays as-is. For leaf nodes, the tooltip body gains a **"See recipe →"** button that navigates to `recipe.html?id=<drink_id>&family=<sour|stirred>`. Branch nodes unchanged.
3. **Favorite affordance on cladogram**
   - Each leaf node renders a star ring (circle outline, `fruit_liqueur` yellow) when favorited.
   - Favorites read from `localStorage['cocktail-favorites-v1']` on load; re-render on `visibilitychange` + `storage` events so toggles elsewhere reflect here.
4. **Bottom nav bar** (new):
   - Left: **VIEW RECIPES** → navigates to `recipe.html?family=<active_tab>` — the archetype page for the current family tab (not a specific drink). From there, user uses next/swipe to enter the drink list. (Rationale: the user is "zooming in" from the family; archetype is the orienting first step.)
   - Center: **★ Favorites** chip — opens bottom sheet listing favorited drinks (tap row → recipe; "Clear all" with confirmation).
   - Right: reserved space (no action in v1).
5. **No UI-exposed config entry.** `/config` accessed by typing the URL directly.

### 3.2 Family archetype page (new — served from `recipe.html`)

Each family has an **archetype page** — a recipe-view-shaped page showing the family's generic formula rather than a specific drink.

**URL:** `recipe.html?family=sour` (no `id`) and `recipe.html?family=stirred`.

**Landing rules:**
- On the family view, tapping the bottom **"VIEW RECIPES"** button lands on the archetype page of the currently active family tab.
- On the recipe view, tapping the top family tab (e.g. switching from a stirred drink to the Sour tab) lands on the archetype page for the newly-selected family. (NOT the first leaf of the new family — the archetype.)
- Prev/next from the archetype goes to the first leaf (forward) or last leaf (back) of that family.
- Direct navigation to a drink id still goes to that drink's recipe view.

**Layout:** same chrome as a regular recipe view (top back/tabs/star area, bottom prev/next). Center content differs:

```
┌────────────────────────────────┐
│  [← FAMILY]          (no ★)    │
│  SOUR · STIRRED  (tabs)        │
├────────────────────────────────┤
│      THE SOUR FAMILY           │  ← title
│                                │
│      (outline pie — wedges     │  ← no icons, muted outlines,
│       labeled by role only,    │    labels always on
│       no specific ingredients) │
│      BASE · CITRUS · SWEET     │
├────────────────────────────────┤
│  spirit + citrus + sweet       │  ← one-line formula
│  shake with ice, strain        │
│                                │
│  2-3 sentence explanation —    │  ← why the family is cohesive,
│  what makes the sour family    │    sourced from existing About
│  interesting, what to notice   │    pages (see §3.2.1 for copy)
│  as you move through it.       │
├────────────────────────────────┤
│  [← back]  [family tree]  [first recipe →] │
└────────────────────────────────┘
```

**Outline pie (no specific drink):**
- Wedges sized by canonical archetype ratios:
  - **Sour family**: BASE 180° (60ml), CITRUS 90° (~23ml → 30ml for label simplicity), SWEET 90° (15ml → 30ml). Slot labels always visible; no icons; muted stroke-only fills (same bucket palette but at reduced opacity, say 0.35, to read as "any base", "any citrus", "any sweet").
  - **Stirred family**: BASE 180° (60ml), ANCHOR 90° (vermouth), ACCENT 90° (modifier). Same muted treatment.
- Star ★ is hidden (archetype pages aren't favoritable).
- Tap-to-toggle-labels not applicable (labels always on).

**No garnish row, no method row below the formula** — keep the copy focused on the family concept, not on garnish variants.

**No ★ star** in the top-right on archetype pages (they're family templates, not drinks).

#### 3.2.1 Copy for archetype pages

Sourced from existing repo writing (`archive/about-root-duplicates/About-CURIOUS.md` and `About-COCKTAIL_NERD.md`) plus the one-liners already in `public/index.html`.

**SOUR family** (draft — refine in Unit 2):

> **The Sour Family**
>
> spirit + citrus + sweet · shake with ice, strain
>
> A sour is the simplest three-part cocktail: a base spirit, something sour (lemon or lime), and something sweet to balance it. Swap the spirit and you get a new drink — gin makes a Gin Sour, whiskey makes a Whiskey Sour, rum and lime make a Daiquiri. Swap the sweet and things get more interesting: honey turns a Gin Sour into a Bee's Knees; maraschino turns a White Lady into an Aviation. The whole family is a single recipe played in different keys.

**STIRRED family** (draft — refine in Unit 2):

> **The Stirred Family**
>
> spirit + vermouth + seasoning · stir with ice, strain
>
> The stirred family is built on depth instead of brightness. No citrus, no shaking — just spirit, an aromatized wine (usually vermouth), and something to season it: bitters, a liqueur, a second vermouth. A Manhattan is rye, sweet vermouth, bitters. A Negroni swaps the bitters for Campari. A Martini swaps the sweet vermouth for dry. The Old Fashioned is the degenerate case — no vermouth at all, just sugar.

Final copy locked during Unit 2 after a quick pass.

### 3.3 Recipe view (`public/recipe.html`) — secondary

Portrait orientation. Single drink per viewport. Layout top→bottom:

```
┌────────────────────────────────┐
│  [← FAMILY]            [★]     │  ← top chrome
│  SOUR · STIRRED  (tabs)        │
├────────────────────────────────┤
│         COCKTAIL NAME          │
│                                │
│         (pie illustration)     │  ← tap bg toggles slot labels
│         BASE · CITRUS · SWEET  │
├────────────────────────────────┤
│  RECIPE CARD                   │
│  • 60ml base                   │
│  • 23ml citrus                 │
│  • 15ml sweet                  │
│  METHOD: shake, strain, up     │
│  GARNISH: cherry               │
│  "swap note" (from cladogram)  │
├────────────────────────────────┤
│  [← prev] [family tree] [next →] │
└────────────────────────────────┘
```

**Interactions:**
- **Top tabs** (Sour · Stirred) — switching families lands on the **archetype page** for the newly-selected family (§3.2), not on a specific drink.
- **Top-right ★** — toggle favorite for current drink; writes to localStorage.
- **Top-left "← FAMILY"** — back to `index.html` preserving active tab.
- **Tap illustration bg** — toggle slot labels (BASE/CITRUS/SWEET for sour, BASE/ANCHOR/ACCENT for stirred, BASE/SWEET for OF). Default off.
- **Swipe left/right** or prev/next buttons — cycle through drinks in current family in depth-first tree order.
- **Bottom center "family tree"** — back to `index.html` (same as top-left).
- Last-viewed drink written to localStorage on every view.

**URL params:**
- `?id=<drink_id>&family=<sour|stirred>` — primary.
- No params → fall back to last-viewed, else first drink in sour family.

**Nomenclature rewrite (everywhere user-facing):**
- "sweetener" → "sweet"
- "sour" → "citrus"

Data bucket *keys* in storage stay stable (`sweetener`, etc.) to avoid palette-data churn. Display labels only.

### 3.4 Config page (`public/config.html`) — admin

Migrated from `viz/ingredient-pie/recipe-page.html`: grid of 46 cocktails with pie illustrations, palette swatch bar, click-to-edit color editor, click-to-filter, slot-label preview toggle.

Changes vs current demo:
- Feature-detect `/api/palette` via HEAD. If present (Fly staging): show **Save to server**. If absent (DreamHost): hide that button, show **Export palette JSON** instead.
- Slot-label preview toggle (so admin can verify label positioning on every drink before shipping).
- Re-path data/helper imports to `/assets/cocktails.js`, `/assets/palette.js`, `/assets/pie.js`.

---

## 4. Favorites API (`public/assets/favorites.js`)

```js
// Storage key: 'cocktail-favorites-v1' → string[] of drink ids
export function getFavorites();
export function isFavorite(id);
export function toggleFavorite(id);   // returns new boolean state
export function clearFavorites();
export function onChange(cb);         // storage event + in-page dispatch
```

Consumers: family view (star rings + favorites sheet), recipe view (top-right star).

---

## 5. Shared data module (`public/assets/cocktails.js`)

Unifies two sources:

- **Tree + swaps** → from current `public/index.html` (`sourTree`, `stirredTree`), minus Paloma.
- **Recipes + slot data** → from `recipe-page.html`'s `RECIPES` object (46 drinks, bl/br/tl/tr slots, garnish, method).

Exports:

```js
export const TREE = { sour, stirred };
export const RECIPES = { gin_sour: {...}, ... };
export function orderedIds(family);   // depth-first leaf order for prev/next
export function meta(id);             // { id, name, family, swap, recipe }
export function familyOf(id);         // 'sour' | 'stirred'
```

Tree is authoritative for family membership and prev/next order. Recipes keyed by id.

---

## 6. Data reconciliation — Paloma

**Action:** remove `paloma` leaf from `sourTree._tequila._tequila_pass.tommys_margarita.children`. Demo already excludes it; this aligns the cladogram to the 46-drink set.

---

## 7. Execution plan (work units)

### Unit 1 — Scaffolding & shared assets
- Create `public/assets/{cocktails.js, palette.js, pie.js, favorites.js}`.
- Migrate RECIPES + tree data; drop Paloma.
- Migrate palette buckets + defaults + `wedgesFor()` geometry.
- Migrate pie-icon helpers (bitters triangles, cherry, mint, twists, egg, sparkling).
- Existing pages still work; no UI change yet.

### Unit 2 — Recipe view (`public/recipe.html`)
- Portrait layout: top chrome, illustration, recipe card, bottom nav.
- URL params, last-viewed persistence, prev/next via `orderedIds()`.
- Swipe (PointerEvent) + button controls.
- Slot-label overlay toggle on illustration-bg tap (family-specific label sets: sour → BASE/CITRUS/SWEET/SUB-BASE, stirred → BASE/ANCHOR/ACCENT, OF → BASE/SWEET).
- Nomenclature rewrite at the render layer.
- Yellow brightness bump; per-slice label color picked by luminance.
- **Archetype page** (§3.2): outline-pie renderer (reduced-opacity fills, labels always on, no icons, no star), family title + one-line formula + explanatory paragraph. Route via `?family=<x>` with no `id`. Prev/next goes first/last drink of family. Top tab switches across archetypes.
- Lock final copy for Sour and Stirred archetype pages (drafts in §3.2.1).

### Unit 3 — Family view additions (`public/index.html`)
- Tooltip for leaves gains "See recipe →" button (navigation).
- Render favorite-star rings on favorited leaves; subscribe to `favorites.onChange`.
- Bottom nav: Recipes button, Favorites chip (bottom sheet).
- Favorites sheet: list + jump-to-recipe + "Clear all" w/ confirmation. Optional "highlight only favorites" filter mode (stretch, see §12 non-goals — may defer).
- Drop Paloma from the tree data.

### Unit 4 — Config page (`public/config.html`)
- Port `recipe-page.html` → `public/config.html`; replace inline data with imports from shared modules.
- Adapt palette save: feature-detect `/api/palette`, fallback to **Export JSON**.
- Slot-label preview toggle.

### Unit 5 — Redirect + staging cleanup
- Update `server.js`: `/` → `/index.html`. Keep `/api/palette`.
- Archive `viz/ingredient-pie/recipe-page.html` + `demo.html` to `archive/viz-ingredient-pie-2026-04-19/` with a README pointing to `public/config.html`.
- Append a "promoted to public/" note to `HANDOFF-2026-04-19.md`.

### Unit 6 — DreamHost deploy prep
- Verify all asset paths are root-relative (`/assets/…`).
- No Node-only deps reach the browser.
- Favicon + manifest links validate.
- iPhone smoke: family view → leaf tap → tooltip "See recipe" → favorite → back → favorites sheet → clear.

### Unit 7 — QA & ship
- Manual test matrix (§11).
- `visual-review` skill screenshots at 375 / 414 / 768 / 1280 widths.
- Accessibility spot-check.
- Deploy to Fly staging; smoke. Then DreamHost rsync.

---

## 8. Palette persistence in prod

DreamHost is static. Flow:

1. Admin opens `config.html` (local `python3 -m http.server` or Fly staging).
2. Tune palette; click **Export palette JSON**.
3. Paste JSON into `public/assets/palette.js` defaults, commit, deploy.

Visitor localStorage still overrides defaults client-side. Fly staging keeps `/api/palette` for convenience during tuning sessions only.

---

## 9. Color accessibility audit (preview)

| bg | fg | role | current | action |
|---|---|---|---|---|
| `#0a0a0a` | `#e8e4dc` | body text | ~15:1 ✓ | keep |
| `#181613` | `#d4c45a` | ml numeric | ~7:1 ✓ but dim | bump to `#e6d670` for perceived brightness (LAYOUT_NOTES asks) |
| `#0a0a0a` | `#5a5650` | family template label | ~3:1 | keep (decorative) |
| `#181613` | `#6a645a` | tt-role label | ~3:1 | keep |
| `#0a0a0a` | `#4a4640` | site-footer | <3:1 ✗ | bump to `#6a6458` |
| pie slice fill | slot label text | per-slice | varies | compute luminance, pick black or white per slice |

Full audit runs in Unit 2.

---

## 10. Test matrix

| Scenario | Expected |
|---|---|
| Load `/` cold | Family view, Sour tab active |
| Switch to Stirred tab | Tree switches |
| Tap leaf (e.g. Negroni) | Tooltip pins; "See recipe →" button visible |
| Tap "See recipe →" | Navigates to `recipe.html?id=negroni&family=stirred` |
| On recipe view, tap ★ | Star fills; family view (on return) shows star ring |
| Recipe prev/next | Cycles through Stirred drinks in depth-first tree order |
| Swipe left on recipe | Next drink |
| Tap illustration bg | Slot labels toggle |
| Favorites sheet | Lists favorited drinks; tap → recipe; "Clear all" confirms |
| Tap **VIEW RECIPES** on family view | Lands on archetype page for active tab (e.g. `recipe.html?family=stirred`) — outline pie, formula, paragraph |
| On archetype page, tap "next →" | Navigates to first leaf of family in tree order |
| On recipe view (stirred drink), tap Sour tab | Lands on sour archetype page, not a specific sour |
| On archetype page | No ★ star visible; tap-bg does nothing (labels already on) |
| `/config` direct | Loads grid + palette editor |
| Export palette JSON | Produces pasteable JSON for `palette.js` defaults |
| iOS Safari | No rubber-band bleed, touch targets ≥ 44px |
| Android Chrome | Same |
| Desktop 1280px | Recipe view centers at portrait aspect; family view fills viewport |

---

## 11. Non-goals (this phase)

- Search / filter by ingredient on family view.
- Multi-language.
- Social sharing of favorites.
- Print-optimized recipe view.
- Seasonal / drink-of-the-day logic.
- Paloma pie-model rework (parked).
- Cross-device favorites sync (localStorage only).

---

## 12. Rollback

Feature branch → Fly staging → DreamHost. DreamHost deploy is manual rsync of `public/`. Rollback:

1. `git show HEAD~1:public/index.html > public/index.html` (etc. for other files).
2. Re-rsync `public/` to DreamHost.
3. No DB, no migrations.
