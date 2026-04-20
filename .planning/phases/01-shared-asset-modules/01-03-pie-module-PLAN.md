---
phase: 01-shared-asset-modules
plan: 03
type: execute
wave: 2
depends_on: [01-02]
files_modified:
  - public/assets/pie.js
autonomous: true
requirements: [ASSET-03]
requirements_addressed: [ASSET-03]
tags: [pie, geometry, svg, modules]

must_haves:
  truths:
    - "public/assets/pie.js loads as a native ES module in the browser with no runtime errors"
    - "wedgesFor(drink) returns an array of {slot, ing, ml, role, start, end} bearings matching the current recipe-page.html geometry behavior for every drink in the RECIPES set"
    - "renderPie(drink) returns an <svg> DOM element with viewBox='0 0 220 220', a guide circle, and one <path class='pie-slice'> per wedge, colored per ingredient bucket via COLOR from palette.js"
    - "A no-BR drink (e.g. gin_sour: bl=60ml gin, tl=23ml lemon, tr=15ml simple) produces the expected three-wedge pie: BL centered at 180°, TL anchored near 12 o'clock, TR sweeping CW from 12"
    - "A sub-base drink (e.g. last_word: bl=30, br=30, tl=30, tr split 15/15) produces BL hugging 9 o'clock sweeping to 6, BR from 3 sweeping CW, TL spanning 360-span to 360, TR split into two wedges CW from 12"
    - "A solo-TR drink with no TL (e.g. fifty_fifty_martini if structured that way) centers TR at 12 with up-to-180° span"
  artifacts:
    - path: "public/assets/pie.js"
      provides: "wedgesFor, renderPie, PIE_CX, PIE_CY, PIE_R, wedgePath, bearingToPoint, DEFAULT_UNIT_ML"
      min_lines: 100
      contains: "export function wedgesFor"
  key_links:
    - from: "public/assets/pie.js renderPie"
      to: "public/assets/palette.js COLOR and ING"
      via: "import { COLOR, ING } from './palette.js'"
      pattern: "import .* from ['\\\"]\\./palette\\.js['\\\"]"
    - from: "public/assets/pie.js wedgesFor"
      to: "drink.slots geometry"
      via: "ml → bearing-span conversion (ml / unit * 90)"
      pattern: "ml / unit \\* 90|\\* 90"
---

<objective>
Port the pie-wedge geometry engine (`wedgesFor`) and SVG pie renderer (`renderPie`) from `viz/ingredient-pie/recipe-page.html` into `public/assets/pie.js`. This is a pure-geometry module with a single external dependency on `palette.js` (for `COLOR` lookup and `ING` ingredient metadata).

Purpose: Phase 2 (recipe view) and the admin palette editor both need identical wedge geometry. Keeping it in one module means any geometry tweak lands in one place.

Output: `public/assets/pie.js` exporting `wedgesFor`, `renderPie`, and the geometry primitives (`PIE_CX`, `PIE_CY`, `PIE_R`, `wedgePath`, `bearingToPoint`) so recipe.html can use them for overlays (slot-label positions, etc.).
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/codebase/CONVENTIONS.md
@viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md

<interfaces>
<!-- Extracted from viz/ingredient-pie/recipe-page.html. Copy verbatim; do not redesign. -->

From recipe-page.html lines 858-874 (geometry primitives):

  const PIE_CX = 110, PIE_CY = 110, PIE_R = 100;

  function bearingToPoint(bearing, r = PIE_R) {
    const rad = (bearing - 0) * Math.PI / 180;
    return [PIE_CX + r * Math.sin(rad), PIE_CY - r * Math.cos(rad)];
  }

  function wedgePath(startBearing, endBearing) {
    const span = endBearing - startBearing;
    if (Math.abs(span - 360) < 0.01) {
      // Full circle — two-arc SVG workaround
      return `M ${PIE_CX} ${PIE_CY - PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${2*PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${-2*PIE_R} Z`;
    }
    const [sx, sy] = bearingToPoint(startBearing);
    const [ex, ey] = bearingToPoint(endBearing);
    const large = span > 180 ? 1 : 0;
    return `M ${PIE_CX} ${PIE_CY} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${PIE_R} ${PIE_R} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`;
  }

From recipe-page.html lines 887-958 — wedgesFor(drink):
  Copy verbatim. It reads drink.slots.{bl, br, tl, tr}, drink.unit_ml (fallback to DEFAULT_UNIT_ML = 30), and produces wedge bearings. The slot-positioning logic is load-bearing — see the long comment block lines 878-886 documenting the bearing conventions (12 o'clock = 0°, 3 o'clock = 90°, clockwise positive).

From recipe-page.html lines 960-995 — renderPie(drink):
  Copy MOST of this, BUT strip out the tooltip and popover bindings (showTooltip, hideTooltip, setFilter, openPopover). Those are page-specific interaction concerns — Phase 2 recipe.html will attach its own listeners. This module returns a pure SVG element with data-* attributes so the consumer can attach listeners as needed.

From recipe-page.html line 431:
  const DEFAULT_UNIT_ML = 30;
  (This also lives in cocktails.js from plan 01 — we import it here for consistency, OR define it locally. Plan 01 already exports it; prefer importing.)
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create public/assets/pie.js with geometry primitives, wedgesFor, and renderPie</name>
  <files>public/assets/pie.js</files>
  <read_first>
    - public/assets/palette.js (the module created in plan 02 — confirm it exports COLOR and ING)
    - public/assets/cocktails.js (plan 01 output — confirm it exports DEFAULT_UNIT_ML and RECIPES; renderPie uses RECIPES shapes indirectly via the drink argument)
    - viz/ingredient-pie/recipe-page.html (lines 858-995 — full geometry + renderer block)
    - viz/ingredient-pie/recipe-page.html (lines 875-886 — the slot bearing convention comments; preserve this comment block verbatim as it's the only documentation of the geometry logic)
  </read_first>
  <behavior>
    - `import { wedgesFor, renderPie, PIE_CX, PIE_CY, PIE_R, wedgePath, bearingToPoint } from '/assets/pie.js'` succeeds.
    - `PIE_CX === 110`, `PIE_CY === 110`, `PIE_R === 100`.
    - `bearingToPoint(0)` returns `[110, 10]` (top of circle).
    - `bearingToPoint(90)` returns `[210, 110]` (right of circle).
    - `bearingToPoint(180)` returns approximately `[110, 210]` (bottom).
    - `wedgePath(0, 360)` returns the full-circle SVG path.
    - For the Gin Sour drink (`{ slots: { bl:{ing:'gin',ml:60,role:'Base'}, tl:{ing:'lemon_juice',ml:23,role:'Sour'}, tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] } }`):
      - `wedgesFor(drink)` returns 3 wedges.
      - BL wedge: `start === 180 - (60/30*90)/2` clamped to 180, `end === 180 + span/2`, where span capped at 180 → start=90, end=270.
      - Actually since bl.ml=60 and unit=30, span = min(60/30*90, 180) = min(180,180) = 180. So BL is full bottom half: start=180-90=90, end=180+90=270.
      - TL wedge: tlSpanRaw = 23/30*90 = 69. Since 69 ≤ 90 and ≥ 45, TL anchors at 12 sweeping CCW: start=360-69=291, end=360.
      - TR wedge: totalSpan = 15/30*90 = 45. TR sweeps CW from 0: start=0, end=45.
    - For the Last Word drink (`{ unit_ml:30, slots: { bl:{ing:'gin',ml:30}, br:{ing:'green_chartreuse',ml:30}, tl:{ing:'lime_juice',ml:30}, tr:[{ing:'maraschino',ml:15},{ing:'simple_syrup',ml:15}] } }`):
      - `wedgesFor(drink)` returns 5 wedges (bl, br, tl, 2×tr).
    - `renderPie(drink)` returns an `<svg>` element with `viewBox="0 0 220 220"`, a child guide `<circle>`, and one `<path class="pie-slice">` per wedge. Each path has `data-ing`, `data-slot`, `data-bucket` attributes.
  </behavior>
  <action>
    Create `public/assets/pie.js` as a native ES module. Structure:

    1. **Header comment**:
       ```js
       // Shared pie geometry + SVG renderer for cocktail-cartography.
       // - Pure geometry (wedgesFor, wedgePath, bearingToPoint) has no dependencies.
       // - renderPie reads COLOR and ING from palette.js to color wedges; DOM-only, no event wiring.
       //   Consumers (public/recipe.html, viz/ingredient-pie/recipe-page.html) attach their own listeners.
       ```

    2. **Imports**:
       ```js
       import { COLOR, ING } from './palette.js';
       ```
       Do NOT import DEFAULT_UNIT_ML from cocktails.js — keep pie.js decoupled from drink data. Define locally:
       ```js
       const DEFAULT_UNIT_ML = 30;
       export { DEFAULT_UNIT_ML };
       ```

    3. **Geometry primitives** — copy from recipe-page.html lines 858-874 verbatim, add `export`:
       ```js
       export const PIE_CX = 110, PIE_CY = 110, PIE_R = 100;

       export function bearingToPoint(bearing, r = PIE_R) {
         const rad = (bearing - 0) * Math.PI / 180;
         return [PIE_CX + r * Math.sin(rad), PIE_CY - r * Math.cos(rad)];
       }

       export function wedgePath(startBearing, endBearing) {
         const span = endBearing - startBearing;
         if (Math.abs(span - 360) < 0.01) {
           return `M ${PIE_CX} ${PIE_CY - PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${2*PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${-2*PIE_R} Z`;
         }
         const [sx, sy] = bearingToPoint(startBearing);
         const [ex, ey] = bearingToPoint(endBearing);
         const large = span > 180 ? 1 : 0;
         return `M ${PIE_CX} ${PIE_CY} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${PIE_R} ${PIE_R} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`;
       }
       ```

    4. **Slot bearing convention comment** — copy the entire block from recipe-page.html lines 875-886 verbatim. This is the ONLY documentation of the wedge-positioning math and must survive intact.

    5. **wedgesFor** — copy from recipe-page.html lines 887-958 verbatim, add `export`. Replace the line `const unit = drink.unit_ml || DEFAULT_UNIT_ML;` — already uses the same constant; if the source references `DEFAULT_UNIT_ML` via the module scope that's fine since we defined it above.

    6. **renderPie** — adapt from recipe-page.html lines 960-995. The key changes:
       - Remove the `showTooltip`, `hideTooltip`, `moveTooltip`, `setFilter`, `openPopover` event listeners. This module must be side-effect-free on the DOM beyond creating the SVG tree.
       - Keep the `data-ing`, `data-slot`, `data-bucket` attributes — consumers will use them for selectors and delegated event listeners.
       - Keep the guide circle.

       Implementation:
       ```js
       export function renderPie(drink) {
         const NS = 'http://www.w3.org/2000/svg';
         const svg = document.createElementNS(NS, 'svg');
         svg.setAttribute('viewBox', '0 0 220 220');

         const guide = document.createElementNS(NS, 'circle');
         guide.setAttribute('cx', PIE_CX);
         guide.setAttribute('cy', PIE_CY);
         guide.setAttribute('r', PIE_R);
         guide.setAttribute('class', 'pie-guide');
         svg.appendChild(guide);

         for (const w of wedgesFor(drink)) {
           const ingMeta = ING[w.ing] || { bucket: 'misc', label: w.ing };
           const color = COLOR[ingMeta.bucket] || COLOR.misc;
           const path = document.createElementNS(NS, 'path');
           path.setAttribute('d', wedgePath(w.start, w.end));
           path.setAttribute('fill', color);
           path.setAttribute('class', 'pie-slice');
           path.dataset.ing = w.ing;
           path.dataset.slot = w.slot;
           path.dataset.bucket = ingMeta.bucket;
           svg.appendChild(path);
         }
         return svg;
       }
       ```

    Use 2-space indentation.
  </action>
  <verify>
    <automated>cd /Users/cotarij/code_repos/cocktail_cartography && node --input-type=module -e "
      // DOM shim for SVG creation and localStorage-check in palette.js
      const makeEl = (ns, tag) => ({ namespaceURI: ns, tagName: (tag||'').toUpperCase(), children: [], attrs: {}, dataset: {}, style: {}, className: '', classList: { _set: new Set(), add(c){this._set.add(c);}, contains(c){return this._set.has(c);} }, setAttribute(k,v){this.attrs[k]=v;}, getAttribute(k){return this.attrs[k];}, appendChild(c){this.children.push(c); return c;} });
      globalThis.document = {
        createElement: (tag) => makeEl(null, tag),
        createElementNS: (ns, tag) => makeEl(ns, tag),
      };
      import('./public/assets/pie.js').then(m => {
        const ginSour = { slots: { bl:{ing:'gin',ml:60,role:'Base'}, tl:{ing:'lemon_juice',ml:23,role:'Sour'}, tr:[{ing:'simple_syrup',ml:15,role:'Sweetener'}] } };
        const lastWord = { unit_ml:30, slots: { bl:{ing:'gin',ml:30,role:'Base'}, br:{ing:'green_chartreuse',ml:30,role:'Sub-base'}, tl:{ing:'lime_juice',ml:30,role:'Sour'}, tr:[{ing:'maraschino',ml:15,role:'Sweetener'},{ing:'simple_syrup',ml:15,role:'Sweetener'}] } };
        const approx = (a, b, eps=0.5) => Math.abs(a-b) < eps;
        const gs = m.wedgesFor(ginSour);
        const lw = m.wedgesFor(lastWord);
        const pt0 = m.bearingToPoint(0);
        const pt90 = m.bearingToPoint(90);
        const svg = m.renderPie(ginSour);
        const checks = [
          ['PIE_CX = 110', m.PIE_CX === 110, m.PIE_CX],
          ['PIE_R = 100', m.PIE_R === 100, m.PIE_R],
          ['bearingToPoint(0) ≈ [110,10]', approx(pt0[0],110) && approx(pt0[1],10), pt0],
          ['bearingToPoint(90) ≈ [210,110]', approx(pt90[0],210) && approx(pt90[1],110), pt90],
          ['gin_sour produces 3 wedges', gs.length === 3, gs.length],
          ['gin_sour bl span is 180', approx(gs.find(w=>w.slot==='bl').end - gs.find(w=>w.slot==='bl').start, 180), gs.find(w=>w.slot==='bl')],
          ['gin_sour tl ends at 360', approx(gs.find(w=>w.slot==='tl').end, 360), gs.find(w=>w.slot==='tl')],
          ['gin_sour tr starts at 0', approx(gs.find(w=>w.slot==='tr').start, 0), gs.find(w=>w.slot==='tr')],
          ['last_word produces 5 wedges (bl, br, tl, 2×tr)', lw.length === 5, lw.length],
          ['last_word br starts at 90', approx(lw.find(w=>w.slot==='br').start, 90), lw.find(w=>w.slot==='br')],
          ['renderPie returns an svg', svg.tagName === 'SVG', svg.tagName],
          ['renderPie svg has viewBox', svg.attrs.viewBox === '0 0 220 220', svg.attrs.viewBox],
          ['renderPie svg has guide + 3 paths', svg.children.length === 4, svg.children.length],
        ];
        let fail = 0;
        for (const [name, ok, actual] of checks) {
          console.log(ok ? '  OK  ' : '  FAIL', name, ok ? '' : '→ got: ' + JSON.stringify(actual));
          if (!ok) fail++;
        }
        process.exit(fail === 0 ? 0 : 1);
      }).catch(e => { console.error(e); process.exit(2); });
    "</automated>
  </verify>
  <acceptance_criteria>
    - `public/assets/pie.js` exists
    - `grep -q "export function wedgesFor" public/assets/pie.js` succeeds
    - `grep -q "export function renderPie" public/assets/pie.js` succeeds
    - `grep -q "export function wedgePath" public/assets/pie.js` succeeds
    - `grep -q "export function bearingToPoint" public/assets/pie.js` succeeds
    - `grep -q "export const PIE_CX" public/assets/pie.js` succeeds
    - `grep -q "import.*from.*palette.js" public/assets/pie.js` succeeds
    - `grep -q "viewBox" public/assets/pie.js` succeeds
    - `grep -v -i "showTooltip\|hideTooltip\|setFilter\|openPopover\|moveTooltip" public/assets/pie.js > /dev/null` — file must NOT reference page-specific event handlers (run this as: `! grep -E "showTooltip|hideTooltip|setFilter|openPopover|moveTooltip" public/assets/pie.js`)
    - The automated verify block exits 0 (all 13 invariants hold)
  </acceptance_criteria>
  <done>
    `public/assets/pie.js` exists, imports cleanly from palette.js, wedgesFor matches source geometry for gin_sour and last_word, renderPie produces a clean SVG with no event listeners attached.
  </done>
</task>

</tasks>

<verification>
1. Node verify script in Task 1 passes all 13 invariants.
2. `viz/ingredient-pie/recipe-page.html` is NOT modified in this plan.
</verification>

<success_criteria>
- ASSET-03: `public/assets/pie.js` exports `wedgesFor()` and an SVG pie renderer — verified.
</success_criteria>

<output>
After completion, create `.planning/phases/01-shared-asset-modules/01-03-SUMMARY.md` covering:
- Line count
- Confirmation that wedgesFor output matches source for gin_sour (3 wedges) and last_word (5 wedges)
- Note that renderPie is event-listener-free so consumers attach their own
- Verify snippet
</output>
