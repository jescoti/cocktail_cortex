---
phase: 01-shared-asset-modules
plan: 02
type: execute
wave: 1
depends_on: []
files_modified:
  - public/assets/palette.js
autonomous: true
requirements: [ASSET-02]
requirements_addressed: [ASSET-02]
tags: [palette, modules, color-system]

must_haves:
  truths:
    - "public/assets/palette.js loads as a native ES module in the browser with no runtime errors"
    - "BUCKETS export is a frozen array of exactly the 24 bucket entries from viz/ingredient-pie/recipe-page.html (same keys, labels, defaults, curated colors)"
    - "ING export is an object keyed by ingredient snake_case id (gin, bourbon, lemon_juice, simple_syrup, etc.) with { label, bucket } values"
    - "COLOR is a live object mapping bucket-key → hex string, seeded from BUCKETS defaults"
    - "loadStoredPalette() reads localStorage['cocktail-palette-v1'], accepts both {key:hex} and {palette:{key:{color:hex}}} shapes, mutates COLOR in place, tolerates missing/malformed JSON"
    - "persistPalette() writes current COLOR to localStorage['cocktail-palette-v1'] as a flat {key:hex} object"
    - "externalIcon(ing) returns a DOM element with the correct class (icon-bitters / icon-absinthe / icon-egg / icon-sparkling / icon-dot) and inline style/dataset matching the current recipe-page.html behavior"
    - "garnishIcon(g) returns a DOM element with the correct class for each garnish type (cherry, twist_lemon, twist_orange, twist_lime, twist_grapefruit, olive, mint, rim_salt, default)"
  artifacts:
    - path: "public/assets/palette.js"
      provides: "BUCKETS, ING, COLOR, STORAGE_KEY, loadStoredPalette, persistPalette, externalIcon, garnishIcon"
      min_lines: 150
      contains: "export const BUCKETS"
  key_links:
    - from: "public/assets/palette.js externalIcon"
      to: "public/assets/palette.js COLOR"
      via: "live reads from COLOR at call time (not captured at module load)"
      pattern: "COLOR\\[meta\\.bucket\\]"
---

<objective>
Port the palette system (buckets, defaults, localStorage loader, ingredient map, pie-icon helpers) from `viz/ingredient-pie/recipe-page.html` into a standalone shared module `public/assets/palette.js`.

Purpose: Phases 2 and 3 both need the palette color table and the icon-rendering helpers. Extracting them into a shared module means one source of truth for bucket defaults and the `cocktail-palette-v1` localStorage contract.

Output: `public/assets/palette.js` with `BUCKETS`, `ING`, `COLOR`, `loadStoredPalette`, `persistPalette`, `externalIcon`, `garnishIcon`, `STORAGE_KEY`.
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
<!-- Extracted from viz/ingredient-pie/recipe-page.html. Copy verbatim into palette.js. -->

From recipe-page.html lines 343-374 — BUCKETS array (24 entries, group/key/label/default/curated):
  See full literal in source at that line range. The array starts at line 343 with Gin and ends at line 373 with Misc.

From recipe-page.html line 376-377 — COLOR seed:
  const COLOR = {};
  for (const b of BUCKETS) COLOR[b.key] = b.default;

From recipe-page.html line 379 — STORAGE_KEY:
  const STORAGE_KEY = 'cocktail-palette-v1';

From recipe-page.html lines 380-395 — loadStoredPalette / persistPalette:
  Copy verbatim; call loadStoredPalette() at module init time so imports get palette-overridden COLOR out of the gate.

From recipe-page.html lines 400-429 — ING map (49 ingredient entries keyed by snake_case).

From recipe-page.html lines 1000-1045 — externalIcon(ing) and garnishIcon(g).
  NOTE: these DOM helpers reference COLOR directly. Preserve that — they must read live values at call time so palette edits propagate without re-imports.

The icon CSS classes (icon-bitters, icon-absinthe, icon-egg, icon-sparkling, icon-dot, icon-cherry, icon-twist, icon-olive, icon-mint, icon-salt) are defined in the <style> block of recipe-page.html. They are NOT this module's concern — Phase 2 (recipe.html) and Phase 3 (index.html additions) will import the CSS or copy the needed rules into their own stylesheets. Document this dependency in a header comment.
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create public/assets/palette.js with BUCKETS, ING, COLOR, loaders, icon helpers</name>
  <files>public/assets/palette.js</files>
  <read_first>
    - viz/ingredient-pie/recipe-page.html (lines 340-395 — BUCKETS, COLOR seed, STORAGE_KEY, load/persist)
    - viz/ingredient-pie/recipe-page.html (lines 400-429 — ING map)
    - viz/ingredient-pie/recipe-page.html (lines 858-995 — for context on how pie.js will consume COLOR; also shows wedgePath/PIE_* constants which are NOT part of this module, they belong to plan 03)
    - viz/ingredient-pie/recipe-page.html (lines 1000-1045 — externalIcon and garnishIcon)
    - viz/ingredient-pie/recipe-page.html (lines 195-260 — CSS for icon classes, for reference only; DO NOT include CSS in palette.js)
  </read_first>
  <behavior>
    - `import { BUCKETS, ING, COLOR, STORAGE_KEY, loadStoredPalette, persistPalette, externalIcon, garnishIcon } from '/assets/palette.js'` succeeds.
    - `BUCKETS.length === 24` (count of bucket entries in the source).
    - `BUCKETS[0].key === 'gin'`.
    - `ING.gin.bucket === 'gin'` and `ING.gin.label === 'Gin'`.
    - `ING.lemon_juice.bucket === 'lemon'`.
    - `ING.amaro_nonino.bucket === 'fortified'` (per source; Nonino lives in fortified bucket).
    - `ING.egg_white.bucket === 'dairy'`.
    - `COLOR.gin === '#ccf4ff'` (default, assuming no localStorage override present).
    - `STORAGE_KEY === 'cocktail-palette-v1'`.
    - `loadStoredPalette()` called with a valid flat JSON in localStorage mutates `COLOR` in place; called with malformed JSON does NOT throw.
    - `externalIcon('angostura_bitters')` returns an HTMLDivElement with class `icon-bitters`, `style.borderBottomColor` set to a hex, `dataset.ing === 'angostura_bitters'`, `dataset.bucket === 'angostura_bitters'`.
    - `externalIcon('peychauds_bitters')` returns a div with classes `icon-bitters peychauds` and `style.borderTopColor` set.
    - `externalIcon('egg_white')` returns a div with class `icon-egg`.
    - `externalIcon('sparkling_water')` returns a div with classes `icon-dot icon-sparkling`.
    - `garnishIcon({ type: 'cherry' })` returns a div with class `icon-cherry` and background set to `COLOR.fruit_liqueur`.
    - `garnishIcon({ type: 'twist_lemon' })` returns a div with class `icon-twist`.
    - `garnishIcon({ type: 'unknown_garnish' })` falls back to `icon-dot` with gray background.
  </behavior>
  <action>
    Create `public/assets/palette.js` as a native ES module. Structure in this exact order:

    1. **Header comment**:
       ```js
       // Shared palette module for cocktail-cartography.
       // - BUCKETS: canonical bucket definitions (group/key/label/default/curated).
       // - ING: ingredient snake_case id → { label, bucket }.
       // - COLOR: live bucket-key → hex map; seeded from BUCKETS defaults, overridden by localStorage['cocktail-palette-v1'].
       // - loadStoredPalette / persistPalette: sync COLOR to/from localStorage.
       // - externalIcon / garnishIcon: DOM element factories. They require CSS classes (icon-bitters, icon-cherry, icon-twist, etc.) to be defined by the consuming page — see viz/ingredient-pie/recipe-page.html <style> block for reference rules (will be migrated into public/assets/palette.css or embedded per-page in Phase 2/3).
       ```

    2. **BUCKETS** — copy the array literal from `viz/ingredient-pie/recipe-page.html` lines 343-374 verbatim. Add `export const` prefix. Do NOT freeze the array (admin tools may want to mutate defaults in memory before export). Preserve ALL curated hex values including unicode strings like 'Bénédictine' if present (none in BUCKETS itself, but watch for it in ING).

    3. **STORAGE_KEY**:
       ```js
       export const STORAGE_KEY = 'cocktail-palette-v1';
       ```

    4. **COLOR** — live mutable map, seeded from defaults:
       ```js
       export const COLOR = {};
       for (const b of BUCKETS) COLOR[b.key] = b.default;
       ```

    5. **loadStoredPalette** — copy from recipe-page.html lines 380-391 verbatim. It must:
       - Read `localStorage.getItem(STORAGE_KEY)`.
       - Accept both shapes: `{key: '#hex'}` OR `{palette: {key: {color: '#hex'}}}`.
       - Validate hex with `/^#[0-9a-f]{6}$/i`.
       - Mutate `COLOR` in place for matching bucket keys.
       - Swallow all errors silently (wrapped in `try {} catch (_) {}`).
       Export it: `export function loadStoredPalette() { ... }`.

    6. **persistPalette** — copy from recipe-page.html lines 392-394:
       ```js
       export function persistPalette() {
         try { localStorage.setItem(STORAGE_KEY, JSON.stringify(COLOR)); } catch (_) {}
       }
       ```

    7. **Auto-load on import** — match source behavior (line 395):
       ```js
       loadStoredPalette();
       ```
       This must run ONLY if `typeof localStorage !== 'undefined'` to keep node-side tests importable. Wrap:
       ```js
       if (typeof localStorage !== 'undefined') loadStoredPalette();
       ```

    8. **ING** — copy the literal from recipe-page.html lines 400-429 verbatim. Add `export const` prefix. Preserve ALL unicode characters (é, ñ, Crème, Curaçao, Bénédictine, Peychaud's — the apostrophe matters).

    9. **externalIcon(ing)** — copy from recipe-page.html lines 1000-1026, add `export`. The function:
       - Creates a div.
       - Checks if `ing` is in the BITTERS set (`angostura_bitters`, `peychauds_bitters`, `orange_bitters`) → class `icon-bitters`, sets `borderTopColor` (peychauds) or `borderBottomColor` (others) to `COLOR[meta.bucket]`.
       - Special cases: `absinthe` → `icon-absinthe` + borderTopColor from `COLOR.absinthe`; `egg_white` → `icon-egg`; `sparkling_water` or `prosecco` → `icon-dot icon-sparkling`.
       - Default: `icon-dot` with `background = COLOR[meta.bucket]`.
       - Sets `dataset.ing = ing` and `dataset.bucket = meta.bucket`.
       - Returns the element.

    10. **garnishIcon(g)** — copy from recipe-page.html lines 1027-1045, add `export`. Switch on `g.type`:
        - `cherry` → `icon-cherry`, background = `COLOR.fruit_liqueur`, dataset.bucket = 'fruit_liqueur'.
        - `twist_lemon` → `icon-twist`, background = `COLOR.lemon`, dataset.bucket = 'lemon'.
        - `twist_orange` → `icon-twist orange`, background = `COLOR.orange_liqueur`, dataset.bucket = 'orange_liqueur'.
        - `twist_lime` → `icon-twist lime`, background = `COLOR.lime`, dataset.bucket = 'lime'.
        - `twist_grapefruit` → `icon-twist grapefruit`, background = `COLOR.other_citrus`, dataset.bucket = 'other_citrus'.
        - `olive` → `icon-olive`.
        - `mint` → `icon-mint`.
        - `rim_salt` → `icon-salt`.
        - default → `icon-dot`, background = '#888'.
        Return the element.

    Use 2-space indentation (per CONVENTIONS.md).

    DO NOT port: `wedgesFor` (belongs to plan 03 / pie.js), `renderPie` (plan 03), `refreshPieColorsFor` (Phase 3), `openPopover` (not in scope of Phase 1 — the palette editor remains on the Fly staging page).
  </action>
  <verify>
    <automated>cd /Users/cotarij/code_repos/cocktail_cartography && node --input-type=module -e "
      // Minimal DOM shim so externalIcon / garnishIcon don't crash in node.
      globalThis.document = {
        createElement: (tag) => {
          const el = { tagName: tag.toUpperCase(), className: '', style: {}, dataset: {}, classList: { _set: new Set(), add(c){this._set.add(c);el.className=(el.className+' '+c).trim();}, contains(c){return this._set.has(c);} } };
          return el;
        }
      };
      import('./public/assets/palette.js').then(m => {
        const checks = [
          ['BUCKETS has 24', m.BUCKETS.length === 24, m.BUCKETS.length],
          ['first bucket is gin', m.BUCKETS[0].key === 'gin', m.BUCKETS[0]?.key],
          ['ING.gin.bucket is gin', m.ING.gin?.bucket === 'gin', m.ING.gin],
          ['ING.lemon_juice.bucket is lemon', m.ING.lemon_juice?.bucket === 'lemon', m.ING.lemon_juice],
          ['ING.amaro_nonino.bucket is fortified', m.ING.amaro_nonino?.bucket === 'fortified', m.ING.amaro_nonino],
          ['ING.egg_white.bucket is dairy', m.ING.egg_white?.bucket === 'dairy', m.ING.egg_white],
          ['COLOR.gin is default', m.COLOR.gin === '#ccf4ff', m.COLOR.gin],
          ['STORAGE_KEY correct', m.STORAGE_KEY === 'cocktail-palette-v1', m.STORAGE_KEY],
          ['externalIcon angostura has icon-bitters class', m.externalIcon('angostura_bitters').className.includes('icon-bitters'), m.externalIcon('angostura_bitters').className],
          ['externalIcon peychauds has peychauds class', m.externalIcon('peychauds_bitters').className.includes('peychauds'), m.externalIcon('peychauds_bitters').className],
          ['externalIcon egg_white has icon-egg', m.externalIcon('egg_white').className.includes('icon-egg'), m.externalIcon('egg_white').className],
          ['externalIcon sparkling_water has icon-sparkling', m.externalIcon('sparkling_water').className.includes('icon-sparkling'), m.externalIcon('sparkling_water').className],
          ['garnishIcon cherry has icon-cherry', m.garnishIcon({type:'cherry'}).className.includes('icon-cherry'), m.garnishIcon({type:'cherry'}).className],
          ['garnishIcon twist_lemon has icon-twist', m.garnishIcon({type:'twist_lemon'}).className.includes('icon-twist'), m.garnishIcon({type:'twist_lemon'}).className],
          ['garnishIcon unknown falls back to icon-dot', m.garnishIcon({type:'___nope___'}).className.includes('icon-dot'), m.garnishIcon({type:'___nope___'}).className],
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
    - `public/assets/palette.js` exists
    - `grep -q "export const BUCKETS" public/assets/palette.js` succeeds
    - `grep -q "export const ING" public/assets/palette.js` succeeds
    - `grep -q "export const COLOR" public/assets/palette.js` succeeds
    - `grep -q "export const STORAGE_KEY" public/assets/palette.js` succeeds
    - `grep -q "export function loadStoredPalette" public/assets/palette.js` succeeds
    - `grep -q "export function persistPalette" public/assets/palette.js` succeeds
    - `grep -q "export function externalIcon" public/assets/palette.js` succeeds
    - `grep -q "export function garnishIcon" public/assets/palette.js` succeeds
    - `grep -q "cocktail-palette-v1" public/assets/palette.js` succeeds (storage key literal present)
    - The automated verify block above exits 0 (all 15 invariants hold)
  </acceptance_criteria>
  <done>
    Module exports the full palette surface; all DOM-helper and data shape invariants verified; no edits to any file outside `public/assets/palette.js`.
  </done>
</task>

</tasks>

<verification>
1. Node verify script in Task 1 passes with all 15 invariants green.
2. `viz/ingredient-pie/recipe-page.html` still opens and works (we did NOT edit it) — its inline BUCKETS/ING/COLOR are left in place for this phase.
3. No other files modified outside `public/assets/palette.js`.
</verification>

<success_criteria>
- ASSET-02: `public/assets/palette.js` exposes buckets, defaults, loader (with localStorage override), and pie-icon helpers — verified.
</success_criteria>

<output>
After completion, create `.planning/phases/01-shared-asset-modules/01-02-SUMMARY.md` covering:
- Final line count
- Confirmation that BUCKETS (24), ING (49-ish, whatever source has), externalIcon, garnishIcon all work in the node shim
- Snippet of verify output
- Note about icon CSS: "palette.js depends on CSS classes that will be defined in public/recipe.html and public/index.html (phase 2/3) — classes listed in header comment."
</output>
