# Session status — 2026-04-21

Long live session covering cladogram layout, recipe-view readability,
tooltip polish, and a commentary rewrite. All changes on `main` and
deployed to `cocktail-cartography.com`.

## Cladogram (public/index.html + viz/cocktail-cladogram/index-adjustable.html)

- **Slot-table layout**: every drink on a unique angular slot. Parents are
  wedged between the halves of their subtrees so no drink shares an angle
  with its parent or child. Fixes middle-child stacking (e.g. Whiskey Sour
  / Final Ward previously collided at the same angle).
- **Inter-family spacer slot** between top-level spirits. RUM / SCOTCH /
  IRISH no longer crowd GIN+DRY or the Old-Fashioned wedge.
- **Gin subtree reordered**: `_gin_lime` before `_gin_lemon` so lime drinks
  (gin lime + rum + tequila + mezcal) form one contiguous arc across the
  bottom wrap.
- **Rings** tuned to Jesse's exports:
  - sour: `[0, 93, 133.5, 143, 193, 235]`
  - stirred: `[0, 111, 121, 175, 227]`
- **branchAngles** for the stirred right-hand side baked in
  (palmetto / rob_roy / bobby_burns / tipperary / \_irish / \_scotch
  / martini / \_rum_s). Override logic now **propagates** a spirit's
  branchAngle to its single root cocktail so dragging doesn't leave a
  kink between label and archetype.
- **Label rotation** normalized to `[-180, 180]` before the flip decision.
  East-side labels (where angles cluster near 360°) stay rightside-up.
- **Spirit-to-root-cocktail inheritance**: spirits with a single root
  cocktail inherit that cocktail's angle, so the arm runs straight
  through the archetype.
- **Adjustable tool**: `STORAGE_KEY` now `cocktail-cladogram-layout-v6`.

## Recipe view (public/recipe.html)

- **Pie scaled to 75%**: 195px mobile, 255px iPad. Frees horizontal space
  for text.
- **Tap-pie interaction** rewritten (latest turn):
  - Slot labels (BASE / CITRUS / SWEET / etc.) at fixed corners outside
    the pie, far from the edges.
  - Ingredient names stacked directly under their slot label in the same
    corner.
  - Groups align: TL/BL right-aligned, TR/BR left-aligned, so text always
    reads away from the pie.
- **Readability pass**:
  - `--muted` raised from `#7a7268` to `#a89e8c`.
  - Method row centered under the recipe card, max-width 440px, font-size
    15px.
  - Commentary 15.5px at `#d6cdb8`.
  - `.rc-role` 11px, `.rc-name` 14px, `.rc-amt` 13px.
  - Tab-btn color `#b0a898` (up from `#8a8078`).
- **iPad scroll/clip fix**: `body { padding-bottom: 140px }` so the
  fixed bottom-nav band stops clipping the commentary.

## Index tooltip (public/index.html)

- **Star** moved to absolute top-right of the tooltip (no border, larger).
- **Recipe button** is now a centered block row at the bottom of the
  tooltip.
- **Font / color bumps**: tt-swap, tt-method, tt-role, tt-comp all larger
  and contrastier.
- **Canvas labels** (branch / citrus / cocktail) sized up: 13 / 11 / 14,
  with brighter fills.

## Commentary (public/assets/commentary.js)

- Rewritten from Jesse's edited `public/assets/commentary-draft.md`.
- **No recipe recap**: paragraphs that just restated the recipe were
  dropped — the recipe card already sits above the commentary in the UI.
- **Prep instructions moved to method**: Whiskey Sour egg-white
  technique, Southside mint-shake technique, and Sazerac
  rinse-and-build-elsewhere technique all relocated from commentary into
  their respective `method` fields in `cocktails.js`.
- **Typos fixed**: "Charteruse" → "Chartreuse", "flavorfulthat" →
  "flavorful that". Voice otherwise untouched; edge-of-grammatical
  constructions preserved.

## Recipe-level changes (public/assets/cocktails.js)

- **Manhattan**: maraschino added as an `Accent` external at
  `"bar spoon (5–10 ml)"` with an inline note explaining the role.
- **Whiskey Sour**, **Southside**, **Sazerac**: method text updated to
  match the richer prep instructions from the commentary draft.

## Asset cache-busting

- All module imports in `public/recipe.html` and `public/index.html`
  now carry `?v=2026-04-21-02`. Future deploys force re-fetch by bumping
  the stamp instead of requiring a hard-refresh.

## Files written

| File | Role |
|---|---|
| `public/index.html` | Deployed cladogram; new layout + readability |
| `public/recipe.html` | Deployed recipe view; scroll, method, labels, pie |
| `public/assets/commentary.js` | New commentary baked from draft |
| `public/assets/commentary-draft.md` | Source-of-truth for commentary edits |
| `public/assets/cocktails.js` | Tree order swap, methods, Manhattan |
| `viz/cocktail-cladogram/index-adjustable.html` | Dev-only, same layout algo |
| `.planning/phases/05-.../SESSION-STATUS-2026-04-21.md` | This file |

## Commits (chronological)

- `bd3903a` feat(05): cladogram slot layout, readability pass, commentary trim
- `58d39a3` chore(assets): cache-bust ?v query on module imports
- `6164f21` style(recipe): shrink pie to 75% for more text room
- `b9a1d35` feat(recipe): ingredient names inside, slot labels outside
- `001a0b1` style(recipe): fixed-corner slot labels outside pie, ingredients stacked below

All deployed to DreamHost (`cocktail-cartography.com`) via
`./deploy.sh jessec1000 cocktail-cartography.com`.

## Open / next session

- If Jesse wants the algorithmic layout without his dragged overrides,
  clear `stirred.branchAngles` and `sour.branchAngles` in both
  `public/index.html` and `viz/cocktail-cladogram/index-adjustable.html`
  and bump `STORAGE_KEY` (v6 → v7).
- If the commentary source gets further edits, rebake from
  `commentary-draft.md`.
- Asset cache bust: bump `?v=2026-04-21-02` to the new date whenever
  you touch `commentary.js`, `cocktails.js`, `pie.js`, `palette.js`, or
  `favorites.js`.
