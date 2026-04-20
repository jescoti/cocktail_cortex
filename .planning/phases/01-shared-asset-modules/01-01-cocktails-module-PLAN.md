---
phase: 01-shared-asset-modules
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - public/assets/cocktails.js
  - public/index.html
autonomous: true
requirements: [ASSET-01, FAMILY-05]
requirements_addressed: [ASSET-01, FAMILY-05]
tags: [data, modules, cocktail-data]

must_haves:
  truths:
    - "public/assets/cocktails.js loads as a native ES module in the browser with no runtime errors"
    - "TREE.sour and TREE.stirred are plain objects with a root children[] list matching the shapes in public/index.html (minus Paloma)"
    - "RECIPES is an object keyed by drink id (snake_case); RECIPES.gin_sour, RECIPES.negroni, RECIPES.old_fashioned exist"
    - "orderedIds('sour') returns a depth-first leaf-order array of drink ids; first entry is 'gin_sour'"
    - "orderedIds('stirred') returns a depth-first leaf-order array of drink ids; first entry is 'manhattan'"
    - "orderedIds('sour') does NOT include 'paloma'"
    - "meta('negroni') returns { id:'negroni', name:'Negroni', family:'stirred', swap:'maraschino → Campari', recipe:{...slot data...} }"
    - "familyOf('gin_sour') === 'sour'; familyOf('negroni') === 'stirred'"
    - "The cladogram rendered on `/` (public/index.html) no longer shows Paloma"
  artifacts:
    - path: "public/assets/cocktails.js"
      provides: "TREE, RECIPES, orderedIds(family), meta(id), familyOf(id)"
      min_lines: 600
      contains: "export const TREE"
    - path: "public/index.html"
      provides: "sourTree with Paloma removed (existing file edited in place)"
      contains: "const sourTree ="
  key_links:
    - from: "public/assets/cocktails.js TREE.sour leaves"
      to: "RECIPES keys"
      via: "every leaf id in TREE.sour has a RECIPES[id] entry (and vice-versa for sour family)"
      pattern: "orderedIds\\('sour'\\).every\\(id => RECIPES\\[id\\]\\)"
    - from: "public/assets/cocktails.js TREE.stirred leaves"
      to: "RECIPES keys"
      via: "every leaf id in TREE.stirred has a RECIPES[id] entry"
      pattern: "orderedIds\\('stirred'\\).every\\(id => RECIPES\\[id\\]\\)"
---

<objective>
Create the shared drink-data module `public/assets/cocktails.js` by merging two existing inline sources: the `sourTree`/`stirredTree` cladogram trees from `public/index.html` and the 46-drink `DRINKS` array from `viz/ingredient-pie/recipe-page.html`. Remove Paloma from the tree (both in the new module and in the existing inline `sourTree` in `public/index.html`).

Purpose: Phases 2 and 3 need one authoritative source of truth for drink data (tree, recipes, ordering, family lookup). Today that data lives inline in two separate HTML files with no overlap; this plan consolidates.

Output: `public/assets/cocktails.js` exporting `TREE`, `RECIPES`, `orderedIds()`, `meta()`, `familyOf()`. Paloma leaf removed from both the new `TREE.sour` and the inline `sourTree` in `public/index.html`.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/ROADMAP.md
@.planning/REQUIREMENTS.md
@.planning/codebase/CONVENTIONS.md
@viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md

<interfaces>
<!-- Extracted from public/index.html (trees) and viz/ingredient-pie/recipe-page.html (DRINKS array) -->
<!-- Copy these shapes VERBATIM into cocktails.js; the executor MUST NOT redesign them. -->

From public/index.html lines 412-522 (two trees):

Tree node shape:
```
{
  id: 'snake_case_id',              // required; '_' prefix = internal/branch-only
  isRoot?: true,                    // root marker
  isBranch?: true,                  // branch (non-leaf) marker
  label?: 'UPPERCASE LABEL',        // display label for branches
  citrusLabel?: true,               // styling hint
  lineColor?: 'LEMON' | 'LIME',     // const references — see below
  tiedToParent?: true,              // inherits parent angle (passthrough)
  degenerate?: true,                // OF (old-fashioned) family styling
  noLabel?: true,                   // suppress branch label
  swap: 'one-line modification vs parent',  // present on leaves + some branches that are ALSO recipes (e.g. gin_sour, manhattan, old_fashioned)
  children?: [...]                  // nested same-shape nodes
}
```

LEMON and LIME are constants defined above the trees in public/index.html. In cocktails.js, replace with hex literals:
- LEMON = '#FFE347'
- LIME  = '#6fb752'

Leaf drink ids (drawn from tree leaves + intermediate "swap" nodes that are also recipes):
- sour family leaves + intermediate drinks (tree-order): gin_sour, bees_knees, fitzgerald, white_lady, aviation, corpse_reviver_2, army_navy, gimlet, southside, last_word, whiskey_sour, gold_rush, final_ward, paper_plane, sidecar, champs_elysees, daiquiri, tommys_margarita, margarita, [paloma REMOVED], mezcal_sour, naked_and_famous, division_bell
- stirred family: manhattan, perfect_manhattan, brooklyn, black_manhattan, greenpoint, monte_carlo, vieux_carre, martinez, vancouver, bijou, negroni, boulevardier, mezcal_negroni, martini, fifty_fifty_martini, tuxedo, alaska, palmetto, rob_roy, bobby_burns, tipperary, old_fashioned, oaxaca_old_fashioned, sazerac

From viz/ingredient-pie/recipe-page.html lines 448-850 (DRINKS array, 46 entries):

Per-drink shape (keyed by `key` in the source array; rekey to id in RECIPES):
```
{
  key: 'gin_sour',                  // → becomes RECIPES key
  name: 'Gin Sour',                 // display name
  family: 'Sour' | 'Stirred',       // capital case in source; store lowercase 'sour'|'stirred' OR preserve and lowercase in familyOf()
  unit_ml?: 30,                     // optional override; default 30 via DEFAULT_UNIT_ML
  slots: {
    bl?: { ing:'gin', ml:60, role:'Base' },
    br?: { ing:'cocchi_americano', ml:30, role:'Sub-base' },
    tl?: { ing:'lemon_juice', ml:23, role:'Sour' },
    tr?: [ { ing:'simple_syrup', ml:15, role:'Sweetener' }, ... ]   // array (split) or single object
  },
  externals: [ { ing:'egg_white', note:'1 white', role:'Extra' }, ... ],
  garnish:   [ { type:'twist_lemon', label:'Lemon twist, expressed' }, ... ],
  method: 'Shake, fine-strain into a coupe.',
  note?: 'optional footnote'
}
```
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Create public/assets/cocktails.js with TREE, RECIPES, and helpers</name>
  <files>public/assets/cocktails.js</files>
  <read_first>
    - public/index.html (lines 300-525 — LEMON/LIME constants and both tree literals)
    - viz/ingredient-pie/recipe-page.html (lines 400-850 — DRINKS array and ING map; you only need DRINKS for this task, ING belongs to palette.js in plan 02)
    - viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md (§5 — module contract)
  </read_first>
  <behavior>
    - `import { TREE, RECIPES, orderedIds, meta, familyOf } from '/assets/cocktails.js'` succeeds in a browser ES-module context.
    - `Object.keys(RECIPES).length === 46`.
    - `TREE.sour.id === '_root'` and `TREE.stirred.id === '_root'`.
    - `orderedIds('sour')[0] === 'gin_sour'`.
    - `orderedIds('stirred')[0] === 'manhattan'`.
    - `orderedIds('sour').includes('paloma') === false`.
    - `orderedIds('sour').every(id => RECIPES[id] !== undefined) === true`.
    - `orderedIds('stirred').every(id => RECIPES[id] !== undefined) === true`.
    - `familyOf('gin_sour') === 'sour'` (lowercase).
    - `familyOf('negroni') === 'stirred'`.
    - `familyOf('nonexistent_drink') === null` (or undefined — document choice in code comment).
    - `meta('negroni')` returns `{ id:'negroni', name:'Negroni', family:'stirred', swap:'maraschino → Campari', recipe: <the full RECIPES.negroni entry> }`.
    - `meta('unknown') === null`.
  </behavior>
  <action>
    Create `public/assets/cocktails.js` as a native ES module (no transpilation, no imports from node_modules). Structure it in this exact order:

    1. **Header comment** — `// Shared drink data for cocktail-cartography. Tree + 46 recipes. See .planning/phases/01-shared-asset-modules/ for provenance.`

    2. **Color line constants** (used inside tree literals):
       ```js
       const LEMON = '#FFE347';
       const LIME  = '#6fb752';
       ```

    3. **sourTree literal** — copy verbatim from `public/index.html` lines 412-472, EXCEPT remove the `paloma` entry. Specifically, the `tommys_margarita` node's `children` array currently contains `{ id:'margarita', swap:'agave → Cointreau' }` and `{ id:'paloma', swap:'+ grapefruit juice' }` — keep only the margarita entry. After removal, `tommys_margarita.children` should be a 1-element array containing only the margarita object.

    4. **stirredTree literal** — copy verbatim from `public/index.html` lines 474-522.

    5. **TREE export**:
       ```js
       export const TREE = { sour: sourTree, stirred: stirredTree };
       ```

    6. **DEFAULT_UNIT_ML constant**:
       ```js
       const DEFAULT_UNIT_ML = 30;
       export { DEFAULT_UNIT_ML };
       ```

    7. **RECIPES object** — transform the `DRINKS` array from `viz/ingredient-pie/recipe-page.html` (lines 448-850, 46 entries) into an object keyed by the drink's `key` field. For each entry:
       - Key the object by the original `key` value (e.g. `gin_sour`, `negroni`).
       - Store the remaining fields as-is: `name`, `family`, `slots`, `externals`, `garnish`, `method`, `unit_ml?`, `note?`.
       - Normalize `family` to lowercase (`'sour'` not `'Sour'`, `'stirred'` not `'Stirred'`) so it matches the tree-family convention used everywhere else in this project.
       - Do NOT drop or rename any fields. Preserve unicode (e.g. `→`, `é`, `Bénédictine`, `Crème`).

       Export it: `export const RECIPES = { /* 46 entries */ };`

       NOTE: Paloma is NOT in the DRINKS array — verified by grep. So no recipe-side Paloma work is needed.

    8. **orderedIds(family)** — depth-first left-to-right leaf traversal. A "leaf" for prev/next purposes = a tree node whose id appears as a key in RECIPES. (This includes intermediate "swap" nodes that are also recipes, like `gin_sour`, `manhattan`, `white_lady`, `sidecar`, `tommys_margarita`, `mezcal_sour`, `martinez`, `negroni`, `martini`, `old_fashioned`.)

       ```js
       export function orderedIds(family) {
         const root = TREE[family];
         if (!root) return [];
         const out = [];
         function walk(node) {
           if (node.id && RECIPES[node.id]) out.push(node.id);
           if (node.children) for (const c of node.children) walk(c);
         }
         walk(root);
         return out;
       }
       ```

       Cache the result in a module-level `_orderedCache = { sour: null, stirred: null }` and return the cached array on subsequent calls to avoid repeated traversal.

    9. **meta(id)**:
       ```js
       export function meta(id) {
         const recipe = RECIPES[id];
         if (!recipe) return null;
         // Walk tree to find the node so we can surface its `swap` string.
         let swap = null;
         function find(node) {
           if (node.id === id) { swap = node.swap || null; return true; }
           if (node.children) for (const c of node.children) if (find(c)) return true;
           return false;
         }
         find(TREE.sour) || find(TREE.stirred);
         return { id, name: recipe.name, family: recipe.family, swap, recipe };
       }
       ```

    10. **familyOf(id)**:
       ```js
       export function familyOf(id) {
         if (!RECIPES[id]) return null;
         return RECIPES[id].family;   // already lowercased at transform time
       }
       ```

    Use 2-space indentation (per CONVENTIONS.md for JavaScript).

    The resulting file will be ~600-800 lines because it embeds 46 full recipe literals. That is expected and correct — this is a data module, not logic. Do not abbreviate or `...` any recipe entries; copy them all in full.
  </action>
  <verify>
    <automated>cd /Users/cotarij/code_repos/cocktail_cartography && node --input-type=module -e "
      import('./public/assets/cocktails.js').then(m => {
        const recipeCount = Object.keys(m.RECIPES).length;
        const sour = m.orderedIds('sour');
        const stirred = m.orderedIds('stirred');
        const checks = [
          ['recipe count is 46', recipeCount === 46, recipeCount],
          ['sour first is gin_sour', sour[0] === 'gin_sour', sour[0]],
          ['stirred first is manhattan', stirred[0] === 'manhattan', stirred[0]],
          ['paloma absent from sour', !sour.includes('paloma'), sour.includes('paloma')],
          ['every sour leaf has a recipe', sour.every(id => m.RECIPES[id]), sour.filter(id => !m.RECIPES[id])],
          ['every stirred leaf has a recipe', stirred.every(id => m.RECIPES[id]), stirred.filter(id => !m.RECIPES[id])],
          ['familyOf gin_sour is sour', m.familyOf('gin_sour') === 'sour', m.familyOf('gin_sour')],
          ['familyOf negroni is stirred', m.familyOf('negroni') === 'stirred', m.familyOf('negroni')],
          ['meta negroni has name', m.meta('negroni')?.name === 'Negroni', m.meta('negroni')?.name],
          ['meta negroni has swap', typeof m.meta('negroni')?.swap === 'string', m.meta('negroni')?.swap],
          ['meta unknown is null', m.meta('zzz_not_real') === null, m.meta('zzz_not_real')],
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
    - File `public/assets/cocktails.js` exists and is > 500 lines
    - `grep -c "^  [a-z_]*:" public/assets/cocktails.js` returns ≥ 46 (RECIPES entries) — approximate sanity check; exact shape verified by the automated node script above
    - `grep -q "export const TREE" public/assets/cocktails.js` succeeds
    - `grep -q "export const RECIPES" public/assets/cocktails.js` succeeds
    - `grep -q "export function orderedIds" public/assets/cocktails.js` succeeds
    - `grep -q "export function meta" public/assets/cocktails.js` succeeds
    - `grep -q "export function familyOf" public/assets/cocktails.js` succeeds
    - `grep -q "paloma" public/assets/cocktails.js` returns NO MATCHES (paloma must be absent)
    - The automated verify block above exits 0 (all 11 invariants hold)
  </acceptance_criteria>
  <done>
    File created; all automated checks pass; executor has NOT touched `viz/ingredient-pie/recipe-page.html` or any other file than `public/assets/cocktails.js` in this task.
  </done>
</task>

<task type="auto" tdd="false">
  <name>Task 2: Remove Paloma leaf from inline sourTree in public/index.html</name>
  <files>public/index.html</files>
  <read_first>
    - public/index.html (lines 455-462 — tequila subtree where Paloma lives)
  </read_first>
  <behavior>
    - After this edit, `grep -c "paloma" public/index.html` returns 0.
    - The `tommys_margarita` node still exists with `margarita` as its only child.
    - Loading `public/index.html` in a browser still renders the sour cladogram (no JS errors; the other 22 sour drinks still appear).
  </behavior>
  <action>
    In `public/index.html`, locate the `tommys_margarita` entry inside `sourTree` (currently around line 457-460):

    ```js
    { id:'tommys_margarita', swap:'the basic (agave syrup)', children: [
      { id:'margarita', swap:'agave → Cointreau' },
      { id:'paloma', swap:'+ grapefruit juice' },
    ]},
    ```

    Delete the entire `{ id:'paloma', swap:'+ grapefruit juice' },` line. Result:

    ```js
    { id:'tommys_margarita', swap:'the basic (agave syrup)', children: [
      { id:'margarita', swap:'agave → Cointreau' },
    ]},
    ```

    Do NOT modify anything else in `public/index.html`. The rest of Phase 3 will migrate this file to import from `public/assets/cocktails.js`, but that's a later phase.

    Rationale (per phase goal): Success criterion #3 requires Paloma to be absent from the cladogram rendered on `/`. Until Phase 3 rewires index.html to import from cocktails.js, the inline `sourTree` is what the page actually renders, so it needs the removal too.
  </action>
  <verify>
    <automated>cd /Users/cotarij/code_repos/cocktail_cartography && test "$(grep -c paloma public/index.html)" = "0" && grep -q "id:'margarita', swap:'agave → Cointreau'" public/index.html && grep -q "id:'tommys_margarita'" public/index.html && echo OK</automated>
  </verify>
  <acceptance_criteria>
    - `grep -c paloma public/index.html` returns exactly 0
    - `grep -q "id:'tommys_margarita'" public/index.html` succeeds (parent node preserved)
    - `grep -q "id:'margarita'" public/index.html` succeeds (sibling preserved)
    - Git diff shows exactly one line removed in `public/index.html` (the paloma entry), no other changes
  </acceptance_criteria>
  <done>
    Paloma removed from inline `sourTree` in `public/index.html`; no other edits to the file.
  </done>
</task>

</tasks>

<verification>
1. `public/assets/cocktails.js` exists and passes the invariants node script in Task 1.
2. `grep -c paloma public/index.html` returns 0.
3. `grep -c paloma public/assets/cocktails.js` returns 0.
4. Open `file:///.../public/index.html` in a browser; the sour cladogram renders without Paloma; no JS console errors.
5. `orderedIds('sour').length === 22` and `orderedIds('stirred').length === 24` (46 total = 22 + 24).
</verification>

<success_criteria>
- ASSET-01: `public/assets/cocktails.js` exports `TREE`, `RECIPES`, `orderedIds`, `meta`, `familyOf` — verified by node script.
- FAMILY-05: Paloma removed from both `TREE.sour` in cocktails.js AND inline `sourTree` in public/index.html — verified by grep.
</success_criteria>

<output>
After completion, create `.planning/phases/01-shared-asset-modules/01-01-SUMMARY.md` covering:
- Final line count of cocktails.js
- Confirmation of 46-entry RECIPES, 22 sour + 24 stirred orderedIds
- Any deviations from the ING/DRINKS shapes in the source file (should be none)
- Snippet of the verify output showing all invariants passed
</output>
