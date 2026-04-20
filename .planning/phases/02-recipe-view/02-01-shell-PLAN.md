---
phase: 02-recipe-view
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - public/recipe.html
autonomous: true
requirements: [RECIPE-01]
tags: [recipe-view, html, css, shell]

must_haves:
  truths:
    - "Navigating to /recipe.html (no params) renders a page with top chrome, a pie illustration area, a recipe card, and a bottom nav bar — no blank page, no JS error"
    - "Every CSS class the shared modules (palette.js/pie.js) reference for icons and pie is defined (icon-bitters, icon-absinthe, icon-egg, icon-sparkling, icon-dot, icon-cherry, icon-twist, icon-olive, icon-mint, icon-salt, pie-slice, pie-guide)"
    - "The page statically loads cocktails.js / palette.js / pie.js / favorites.js as native ES modules with no bundler and with relative paths ./assets/<file>"
    - "A single hardcoded drink (negroni) renders its pie SVG and its ingredient list, proving the shell is wired to real data"
  artifacts:
    - path: "public/recipe.html"
      provides: "Recipe view shell — HTML + inline CSS + minimal ESM bootstrap that imports all four shared modules and renders one drink"
      min_lines: 250
      contains:
        - "import { RECIPES, meta } from './assets/cocktails.js'"
        - "import { renderPie } from './assets/pie.js'"
        - "id=\"recipe-root\""
        - "id=\"recipe-pie\""
        - "id=\"recipe-card\""
        - "class=\"top-chrome\""
        - "class=\"bottom-nav\""
        - ".pie-slice"
        - ".pie-guide"
        - ".icon-bitters"
        - ".icon-cherry"
        - ".icon-twist"
        - ".icon-mint"
        - ".icon-dot"
        - ".icon-egg"
        - ".icon-absinthe"
        - ".icon-sparkling"
        - ".icon-olive"
        - ".icon-salt"
  key_links:
    - from: "public/recipe.html"
      to: "public/assets/cocktails.js, public/assets/palette.js, public/assets/pie.js, public/assets/favorites.js"
      via: "native ES module imports with ./assets/<name>.js relative paths"
      pattern: "import .* from ['\"]./assets/(cocktails|palette|pie|favorites)\\.js['\"]"
---

<objective>
Create `public/recipe.html` — the static shell for the single-cocktail portrait view. This plan delivers the HTML skeleton, inline CSS, and a minimal ESM bootstrap that proves the shared asset modules (cocktails / palette / pie / favorites) load and render from a native `<script type="module">` tag with no bundler.

Purpose: Establish the file, the DOM IDs, and the full CSS vocabulary (icon classes, pie slice classes, top-chrome, recipe-card, bottom-nav) that subsequent plans (02-02 routing, 02-03 nav, 02-04 overlays) will hook into. Keeps later plans focused on behavior, not layout debugging.

Output: One new file, `public/recipe.html`, that can be opened in a browser and shows a working Negroni recipe. All routing, favorite toggling, swipe, and slot-label overlay are stubbed / deferred to later plans.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/ROADMAP.md
@.planning/REQUIREMENTS.md
@.planning/STATE.md
@.planning/phases/01-shared-asset-modules/01-01-SUMMARY.md
@.planning/phases/01-shared-asset-modules/01-02-SUMMARY.md
@.planning/phases/01-shared-asset-modules/01-03-SUMMARY.md
@.planning/phases/01-shared-asset-modules/01-04-SUMMARY.md

# Existing page used as the style/convention baseline for fonts, color palette, and mobile-first tab-bar layout:
@public/index.html

# Source of truth for the recipe-card / pie-wrap / icon-row / recipe-grid markup and CSS. DO NOT import from this file — port the CSS rules and DOM patterns inline into recipe.html (per locked decision #9 in PLAN-recipe-view-2026-04-19.md: CSS is inlined per page, no shared stylesheet).
@viz/ingredient-pie/recipe-page.html

<interfaces>
<!-- Shared asset module APIs that recipe.html must import. Paths are relative from /public/recipe.html. -->

From ./assets/cocktails.js:
```js
export const TREE;            // { sour, stirred } root nodes
export const RECIPES;         // { [id]: { id, name, family, slots:{bl,br,tl,tr}, externals, garnish, method, note?, unit_ml? } }
export function orderedIds(family);   // 'sour' | 'stirred' -> string[] (depth-first leaf order)
export function meta(id);             // -> { id, name, family, swap, recipe } | null
export function familyOf(id);         // -> 'sour' | 'stirred' | null
export const DEFAULT_UNIT_ML;         // 30
```

From ./assets/palette.js:
```js
export const BUCKETS;         // bucket array
export const ING;             // { [ingredient_id]: { label, bucket } }
export const COLOR;           // live { [bucket_key]: '#hex' }, seeded from BUCKETS.default
export const STORAGE_KEY;     // 'cocktail-palette-v1'
export function loadStoredPalette();
export function persistPalette();
export function externalIcon(ingId);  // -> HTMLDivElement with icon-<type> class
export function garnishIcon(g);       // g = { type, label } -> HTMLDivElement
```

From ./assets/pie.js:
```js
export const PIE_CX, PIE_CY, PIE_R;
export function bearingToPoint(bearing, r?);
export function wedgePath(startBearing, endBearing);
export function wedgesFor(drink);       // -> [{ slot, ing, ml, role, start, end }, ...]
export function renderPie(drink);       // -> SVGSVGElement with viewBox "0 0 220 220", .pie-guide circle, .pie-slice paths
export const DEFAULT_UNIT_ML;
```

From ./assets/favorites.js:
```js
export const STORAGE_KEY;     // 'cocktail-favorites-v1'
export function getFavorites();
export function isFavorite(id);
export function toggleFavorite(id);    // -> new boolean state
export function clearFavorites();
export function onChange(cb);          // -> unsubscribe fn
```

Sample RECIPES entry shape (from cocktails.js):
```js
negroni: {
  id: 'negroni', name:'Negroni', family:'stirred',
  slots: {
    bl:{ ing:'gin',            ml:30, role:'Base' },
    tl:{ ing:'sweet_vermouth', ml:30, role:'Anchor' },
    tr:[{ ing:'campari',       ml:30, role:'Accent' }]
  },
  externals: [],
  garnish:   [{ type:'twist_orange', label:'Orange twist' }],
  method:    'Stir with ice, strain into a rocks glass over a large cube.',
  note:      'maraschino → Campari'     // swap note, OPTIONAL, not all drinks have one
}
```
Note on nomenclature: role fields in storage still read 'Sour' / 'Sweetener'. Render-layer rewrite (Sour→Citrus, Sweetener→Sweet) is the job of plan 02-02, NOT this plan. This plan renders role strings verbatim as a stub.

Sample icon-row expectations (from recipe-page.html lines ~253-258, ~186-251): `.recipe` uses `grid-template-columns: 68px 1fr auto` with `--mono` font; pie-wrap is 220×220. Port CSS verbatim but keep the dark palette used by `public/index.html` (bg #0a0a0a, panel #181613, rule #2a2620, ink #e8e4dc, muted #7a7268, mono font 'JetBrains Mono', serif 'Playfair Display', sans 'DM Sans').
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create public/recipe.html static shell (HTML + inline CSS)</name>
  <read_first>
    - public/index.html (lines 1–70 for <head>, font links, viewport meta, base color palette, tab-bar styling to reuse verbatim)
    - viz/ingredient-pie/recipe-page.html (lines 1–260 for CSS: .card, .pie-wrap, .pie-slice, .pie-guide, .icon-row, all .icon-* classes, .recipe grid rules)
    - public/assets/palette.js (lines 109–155 — externalIcon/garnishIcon class names used; these are the names the CSS must define)
    - public/assets/pie.js (lines 118–146 — renderPie DOM output: <svg viewBox="0 0 220 220"><circle class="pie-guide"/><path class="pie-slice" data-ing data-slot data-bucket/>...</svg>)
  </read_first>
  <files>public/recipe.html</files>
  <action>
Create `public/recipe.html` as a complete standalone page. Follow the head/meta conventions from `public/index.html` verbatim (charset, viewport with `maximum-scale=1.0, user-scalable=no, viewport-fit=cover`, theme-color, apple meta tags, manifest link, favicons, Google Fonts import for Playfair Display + JetBrains Mono + DM Sans).

Title: `Recipe · Cocktail Cartography`.

Inline `<style>` block MUST include, at minimum:

1. CSS reset (`* { margin:0; padding:0; box-sizing:border-box }`) and base body styles matching public/index.html (bg #0a0a0a, color #e8e4dc, font-family 'DM Sans', `overscroll-behavior:none`, `touch-action: manipulation`). Use `min-height:100vh`, portrait layout — `display:flex; flex-direction:column` on body.

2. CSS custom properties at `:root` level mirroring recipe-page.html's palette (adapt to the darker cocktails.com palette):
   ```
   --bg: #0a0a0a;
   --panel: #181613;
   --rule: #2a2620;
   --ink: #e8e4dc;
   --muted: #7a7268;
   --ml-num: #e6d670;   /* bumped from #d4c45a per Plan §9 — yellow brightness bump */
   --mono: 'JetBrains Mono', monospace;
   --serif: 'Playfair Display', serif;
   --sans: 'DM Sans', sans-serif;
   ```

3. Top chrome: `.top-chrome` (sticky top, padding 12px 16px, flex row with space-between). Children: `.back-btn` (left, text "← FAMILY", links to `/index.html`, tab-preserving link will be plan 02-03's concern — here just href="/index.html"), `.fav-btn` (right, ★ button, 44×44px touch target, `aria-label="Toggle favorite"`, initial state empty — wiring in 02-02). Below the top bar: `.tab-bar` with two `.tab-btn` (SOUR, STIRRED) reusing the exact styles from public/index.html (active.sour green `#7aaa6e`, active.stirred orange `#c4956a`, uppercase JetBrains Mono, 14px letter-spacing 0.18em). Tabs are visual only in this plan — no active state toggling; give each an `id` (`tab-sour`, `tab-stirred`) and a `data-family` attribute (`sour`, `stirred`).

4. Illustration area: `#recipe-pie` wrapper centered, width 260px max, aspect 1:1, `padding: 20px`. Inner slot for the SVG (the `renderPie()` output goes here). Below pie, a `#recipe-title` <h1> (Playfair Display, 1.8rem, center) and `#recipe-family` line (mono, 9px, uppercase, `color: var(--muted)`, center).

5. Recipe card: `#recipe-card` container with class `.recipe-card`, port the `.recipe` grid rules verbatim from recipe-page.html (lines 253–258: `display:grid; grid-template-columns: 68px 1fr auto; gap: 4px 10px; padding-top:12px; border-top:1px solid var(--rule); align-items:baseline; font-family:var(--mono)`). Sub-classes to define: `.rc-role` (10px, uppercase, `color: var(--muted)`, letter-spacing 0.1em, text-align:right), `.rc-name` (13px, `color:var(--ink)`), `.rc-amt` (12px, mono, `color:var(--ml-num)`), `.rc-extra` (dimmed variant: `.rc-extra.rc-role, .rc-extra.rc-name, .rc-extra.rc-amt { opacity: 0.78 }`), `.rc-garnish` (same as extra). Below the grid: `.method-row` (padding 14px 0, font-size 14px, `color: var(--ink)`) and `.swap-note` (italic, 13px, `color: var(--muted)`, padding-top 8px).

6. Icon row: `.icon-row { display:flex; gap:12px; align-items:center; justify-content:center; min-height:22px; flex-wrap:wrap; margin: 12px 0 }`. Port ALL of these verbatim from recipe-page.html lines 196–251: `.icon-bitters`, `.icon-bitters.peychauds`, `.icon-dot`, `.icon-absinthe`, `.icon-egg`, `.icon-sparkling`, `.icon-cherry`, `.icon-cherry::before`, `.icon-twist` + `.orange` / `.lime` / `.grapefruit` variants, `.icon-olive`, `.icon-mint` (with the `clip-path: path('M 6 0 Q 12 9, 11 17 Q 9 22, 6 22 Q 3 22, 1 17 Q 0 9, 6 0 Z')`), `.icon-salt`. Copy exactly — these match the DOM that `palette.js`' `externalIcon()` and `garnishIcon()` produce.

7. Pie SVG styling: `.pie-wrap { width: 220px; height: 220px; margin: 0 auto }` + `.pie-wrap svg { display:block; width:100%; height:100%; overflow:visible }` + `.pie-slice { stroke: var(--panel); stroke-width: 1.5; stroke-linejoin: round; transition: filter 0.15s }` + `.pie-guide { fill:none; stroke:#1f1f25; stroke-width:1 }`. The `renderPie()` output will be inserted inside `.pie-wrap`.

8. Bottom nav: `.bottom-nav` (fixed to bottom OR at end of flex column, full width, border-top 1px solid var(--rule), padding 12px 16px, flex row with three equal buttons). Buttons: `#prev-btn` (left, text "← PREV", 44px min-height), `#family-btn` (center, text "FAMILY TREE", links to `/index.html`), `#next-btn` (right, text "NEXT →"). Style as `.nav-btn` with mono font, 0.72rem, letter-spacing 0.14em, uppercase, `color: var(--muted)`, background transparent, border none. `#prev-btn` and `#next-btn` are disabled-looking in this plan (no wiring yet) — give them `disabled` attribute. `#family-btn` is a real `<a href="/index.html">`.

9. Slot-label overlay placeholder: an `#slot-labels` div positioned absolutely over `#recipe-pie`, `pointer-events: none`, `opacity: 0`, `transition: opacity 0.15s`, default empty. (Wiring in plan 02-04.)

10. Plan §9 text-on-colored-bg spot fixes: (a) the `--ml-num` bump to `#e6d670` above. (b) `.rc-name.clickable { cursor: pointer }` style (no hover side effects in this plan). (c) site-footer (if you include one): use `color: #6a6458` (bumped from #4a4640). No footer required in recipe.html though — skip.

11. Body structure (inside `<body>`):
    ```html
    <div class="top-chrome">
      <a class="back-btn" href="/index.html">← FAMILY</a>
      <button class="fav-btn" id="fav-btn" aria-label="Toggle favorite">☆</button>
    </div>
    <div class="tab-bar">
      <button class="tab-btn sour"    id="tab-sour"    data-family="sour">SOUR</button>
      <button class="tab-btn stirred" id="tab-stirred" data-family="stirred">STIRRED</button>
    </div>
    <main id="recipe-root">
      <h1 id="recipe-title">—</h1>
      <div id="recipe-family">—</div>
      <div class="pie-wrap" id="recipe-pie"><div id="slot-labels"></div></div>
      <div class="icon-row" id="recipe-icons"></div>
      <div class="recipe-card" id="recipe-card"></div>
      <div class="method-row" id="recipe-method"></div>
      <div class="swap-note"  id="recipe-swap"></div>
    </main>
    <nav class="bottom-nav">
      <button class="nav-btn" id="prev-btn" disabled>← PREV</button>
      <a class="nav-btn" id="family-btn" href="/index.html">FAMILY TREE</a>
      <button class="nav-btn" id="next-btn" disabled>NEXT →</button>
    </nav>
    ```

12. Bootstrap script (module) at end of `<body>`:
    ```html
    <script type="module">
      import { RECIPES, meta, orderedIds, familyOf } from './assets/cocktails.js';
      import { externalIcon, garnishIcon, ING }       from './assets/palette.js';
      import { renderPie }                             from './assets/pie.js';
      import { isFavorite, toggleFavorite, onChange }  from './assets/favorites.js';

      // Minimal shell-proof render: hardcoded to 'negroni' — plan 02-02 replaces this with URL-param routing.
      const drink = RECIPES.negroni;
      document.getElementById('recipe-title').textContent  = drink.name;
      document.getElementById('recipe-family').textContent = drink.family.toUpperCase();
      document.getElementById('recipe-pie').appendChild(renderPie(drink));

      // Icon row (externals + garnish)
      const iconRow = document.getElementById('recipe-icons');
      for (const ext of drink.externals) iconRow.appendChild(externalIcon(ext.ing));
      for (const g   of drink.garnish)   iconRow.appendChild(garnishIcon(g));

      // Recipe-card grid: port the addRow helper from recipe-page.html lines 1077–1093
      // Render role labels VERBATIM from the data (no nomenclature rewrite yet — that is plan 02-02)
      const card = document.getElementById('recipe-card');
      const addRow = (role, name, amt, extra='') => {
        const r = document.createElement('div'); r.className='rc-role ' +extra; r.textContent=role; card.appendChild(r);
        const n = document.createElement('div'); n.className='rc-name ' +extra; n.textContent=name; card.appendChild(n);
        const a = document.createElement('div'); a.className='rc-amt '  +extra; a.textContent=amt;  card.appendChild(a);
      };
      const s = drink.slots;
      if (s.bl) addRow((s.bl.role||'Base').toUpperCase(),     ING[s.bl.ing]?.label || s.bl.ing, s.bl.ml+' ml');
      if (s.br) addRow((s.br.role||'Sub-base').toUpperCase(), ING[s.br.ing]?.label || s.br.ing, s.br.ml+' ml');
      if (s.tl) addRow((s.tl.role||'Sour').toUpperCase(),     ING[s.tl.ing]?.label || s.tl.ing, s.tl.ml+' ml');
      if (s.tr) {
        const items = Array.isArray(s.tr) ? s.tr : [s.tr];
        for (const it of items) addRow((it.role||'Sweetener').toUpperCase(), ING[it.ing]?.label || it.ing, it.ml+' ml');
      }
      for (const ext of drink.externals) addRow((ext.role||'Seasoning').toUpperCase(), ING[ext.ing]?.label || ext.ing, ext.note || 'dash', 'rc-extra');
      for (const g   of drink.garnish)   addRow('GARNISH', g.label || g.type, '', 'rc-garnish');

      // Method + swap (swap comes from meta(id).swap, NOT drink.note — drink.note is a different "author's note" field)
      document.getElementById('recipe-method').textContent = drink.method || '';
      const m = meta(drink.id);
      document.getElementById('recipe-swap').textContent = m?.swap ? ('swap: ' + m.swap) : '';
    </script>
    ```

CRITICAL constraints:
- Use RELATIVE import paths `./assets/cocktails.js` (NOT `/assets/...` absolute, NOT `./public/assets/...`). The file lives at /public/recipe.html and the modules are at /public/assets/*.js.
- DO NOT wire favorite toggle, URL params, prev/next, swipe, tab switching, or slot-label overlay in this plan. Those are 02-02/02-03/02-04.
- DO NOT add any `<script src>` — only `<script type="module">`.
- DO NOT import from `viz/ingredient-pie/recipe-page.html` — port the CSS rules, not the JS.
- Use `drink.note` (author's note on the recipe) as-is, displayed nowhere in this plan. The "swap note" shown under the card comes from `meta(id).swap`, which is the swap string from the cladogram tree (e.g. negroni's swap is "the archetype" or similar — whatever cocktails.js surfaces via meta()).
  </action>
  <verify>
    <automated>
bash -c '
set -e
F=public/recipe.html
test -f "$F" || { echo "MISSING: $F"; exit 1; }
grep -q "import { RECIPES, meta" "$F" || { echo "missing cocktails import"; exit 1; }
grep -q "from .\./assets/cocktails\.js." "$F" || { echo "wrong cocktails import path"; exit 1; }
grep -q "from .\./assets/palette\.js."    "$F" || { echo "wrong palette import path"; exit 1; }
grep -q "from .\./assets/pie\.js."        "$F" || { echo "wrong pie import path"; exit 1; }
grep -q "from .\./assets/favorites\.js."  "$F" || { echo "wrong favorites import path"; exit 1; }
for id in recipe-root recipe-pie recipe-card recipe-title recipe-family recipe-icons recipe-method recipe-swap slot-labels fav-btn tab-sour tab-stirred prev-btn next-btn family-btn; do
  grep -q "id=.$id." "$F" || { echo "missing id=$id"; exit 1; }
done
for cls in top-chrome tab-bar bottom-nav nav-btn pie-wrap pie-slice pie-guide icon-row icon-bitters icon-absinthe icon-egg icon-sparkling icon-dot icon-cherry icon-twist icon-olive icon-mint icon-salt recipe-card rc-role rc-name rc-amt rc-extra rc-garnish method-row swap-note; do
  grep -q "\.$cls\b" "$F" || { echo "missing CSS class .$cls"; exit 1; }
done
grep -q "renderPie" "$F" || { echo "missing renderPie usage"; exit 1; }
grep -q "externalIcon" "$F" || { echo "missing externalIcon usage"; exit 1; }
grep -q "garnishIcon" "$F" || { echo "missing garnishIcon usage"; exit 1; }
grep -q "e6d670" "$F" || { echo "missing yellow bump #e6d670 for --ml-num"; exit 1; }
LINES=$(wc -l < "$F")
test "$LINES" -ge 250 || { echo "too few lines ($LINES < 250) — shell likely incomplete"; exit 1; }
echo OK
'
    </automated>
  </verify>
  <done>
    - public/recipe.html exists, imports all four shared modules by relative path, defines every required id and CSS class, uses `#e6d670` for ml numerics, and is at least 250 lines.
    - Opening the file in a browser (e.g. `python3 -m http.server 8000` from repo root then /public/recipe.html) renders the Negroni name, family line, pie with 3 wedges, method text, and the bottom nav — with no console errors.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 2: Human smoke test of shell</name>
  <what-built>
    Static shell at /public/recipe.html that statically renders the Negroni drink using the four shared asset modules.
  </what-built>
  <how-to-verify>
    1. From the repo root, run a static file server: `python3 -m http.server 8000`
    2. Open http://localhost:8000/public/recipe.html in a browser (desktop is fine, iOS Safari if easy).
    3. Confirm visually: "Negroni" title, family line says STIRRED, a three-wedge pie renders (red / gold / pink-ish), an orange-twist icon appears under the pie, the recipe card shows three ingredient rows (BASE / ANCHOR or SOUR / ACCENT or SWEETENER — roles NOT yet rewritten) each with 30 ml.
    4. Open the devtools console and confirm there are NO red errors.
    5. Resize to ~375px width; layout should remain portrait and not horizontally scroll.
  </how-to-verify>
  <resume-signal>Type "approved" when the shell renders cleanly, or describe visual/layout issues (missing icons, broken pie, overflow) for a revision pass.</resume-signal>
</task>

</tasks>

<verification>
- `grep -c "./assets/" public/recipe.html` ≥ 4 (all four shared modules)
- No `src=` on script tags (only `type="module"` imports)
- `wc -l public/recipe.html` ≥ 250
- Human smoke test passes
</verification>

<success_criteria>
- Shell file exists, loads all four shared asset modules, renders a hardcoded Negroni end-to-end (pie + card + icon + method).
- All CSS classes needed by palette.js/pie.js output are defined.
- No runtime JS errors.
- Plan §9 yellow brightness bump (`#e6d670`) applied to ml numerics.
- Ready for plan 02-02 to add URL-param routing, favorite toggle, nomenclature rewrite, and last-viewed persistence.
</success_criteria>

<output>
After completion, create `.planning/phases/02-recipe-view/02-01-SUMMARY.md`.
</output>
