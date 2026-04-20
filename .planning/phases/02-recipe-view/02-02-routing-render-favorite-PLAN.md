---
phase: 02-recipe-view
plan: 02
type: execute
wave: 2
depends_on: [02-01]
files_modified:
  - public/recipe.html
autonomous: true
requirements: [RECIPE-02, RECIPE-06, RECIPE-07, RECIPE-08]
tags: [recipe-view, routing, render, favorites, nomenclature]

must_haves:
  truths:
    - "Visiting /recipe.html?id=negroni&family=stirred renders Negroni (pie, rows, method, orange-twist icon) — the URL drives the render, not a hardcoded id"
    - "Visiting /recipe.html with no params falls back to the last-viewed id from localStorage; if that is missing, falls back to the first id in orderedIds('sour') (gin_sour)"
    - "Every visit writes the current drink id to localStorage['cocktail-recipe-last-viewed-v1']"
    - "Tapping the top-right ★ toggles localStorage['cocktail-favorites-v1'] for the current drink and the icon reflects the state (☆ when not-favorited, ★ when favorited) — persists across refresh"
    - "Ingredient rows use 'CITRUS' (not 'SOUR') and 'SWEET' (not 'SWEETENER') at the render layer, while storage/data keys and role strings remain unchanged"
    - "When a drink id is unknown (bad URL), the page does not white-screen — it falls through to the fallback chain and renders something"
  artifacts:
    - path: "public/recipe.html"
      provides: "URL-driven render, favorite toggle wired to favorites.js, last-viewed persistence, nomenclature rewrite at render layer"
      contains:
        - "URLSearchParams"
        - "cocktail-recipe-last-viewed-v1"
        - "toggleFavorite"
        - "isFavorite"
        - "CITRUS"
        - "SWEET"
  key_links:
    - from: "public/recipe.html"
      to: "URLSearchParams → RECIPES[id]"
      via: "resolveDrinkId() function that returns the id to render"
      pattern: "new URLSearchParams\\(location\\.search\\)"
    - from: "public/recipe.html ★ button"
      to: "favorites.js toggleFavorite / isFavorite"
      via: "click handler + onChange subscription"
      pattern: "toggleFavorite\\(.*\\)"
    - from: "public/recipe.html"
      to: "localStorage['cocktail-recipe-last-viewed-v1']"
      via: "setItem after each successful render"
      pattern: "setItem\\(.cocktail-recipe-last-viewed-v1."
---

<objective>
Replace the hardcoded-Negroni bootstrap from plan 02-01 with URL-parameter-driven routing, add the favorite toggle on the top-right ★, persist the last-viewed drink id on every view, and apply the locked nomenclature rewrite ("sour" → "citrus", "sweetener" → "sweet") at the render layer only.

Purpose: This is the data-binding plan. After it lands, `/recipe.html?id=<drink_id>&family=<fam>` is a real deep link, the ★ actually works, and the page survives bad/empty params gracefully. This plan does NOT touch prev/next buttons, swipe, tab switching, or the slot-label overlay — those are plan 02-03 / 02-04.

Output: a mutated `public/recipe.html` whose module script is a proper `render(id)` pipeline.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/REQUIREMENTS.md
@.planning/phases/01-shared-asset-modules/01-01-SUMMARY.md
@.planning/phases/01-shared-asset-modules/01-04-SUMMARY.md
@.planning/phases/02-recipe-view/02-01-SUMMARY.md
@public/recipe.html
@public/assets/cocktails.js
@public/assets/favorites.js

<interfaces>
<!-- APIs used in this plan (recap from 02-01 context) -->

From ./assets/cocktails.js:
  RECIPES[id]                 — may be undefined for bogus ids
  meta(id)                    — returns { id, name, family, swap, recipe } or null
  familyOf(id)                — 'sour' | 'stirred' | null
  orderedIds('sour')[0]       === 'gin_sour'   (fallback anchor)
  orderedIds('stirred')[0]    === 'manhattan'

From ./assets/favorites.js:
  getFavorites()              — string[]
  isFavorite(id)              — boolean
  toggleFavorite(id)          — returns new boolean state, broadcasts to onChange listeners
  onChange(cb)                — returns unsubscribe fn; cb receives fresh string[]

Locked storage keys (do NOT invent new names):
  'cocktail-favorites-v1'         (owned by favorites.js — do not write directly from recipe.html)
  'cocktail-recipe-last-viewed-v1' (owned by this plan — introduced here)

Nomenclature rewrite rule (locked, see REQUIREMENTS.md RECIPE-08 + design doc):
  Role label in data  ->  Rendered label
  'Base'              ->  'BASE'
  'Sub-base'          ->  'SUB-BASE'
  'Sour'              ->  'CITRUS'       (rewritten)
  'Sweetener'         ->  'SWEET'        (rewritten)
  'Anchor'            ->  'ANCHOR'
  'Accent'            ->  'ACCENT'
  'Seasoning'         ->  'SEASONING'
  'Extra'             ->  'EXTRA'
  (anything else)     ->  role.toUpperCase()
Storage/data stays unchanged — only the DOM text content is rewritten.
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Introduce resolveDrinkId(), renderDrink(), and last-viewed persistence</name>
  <read_first>
    - public/recipe.html (the bootstrap block from plan 02-01 — you are replacing it)
    - public/assets/cocktails.js (lines 1–80 for TREE shape and the orderedIds/meta/familyOf exports; check line ~552 for the end, but the top is enough to confirm exports)
    - public/assets/favorites.js (entire file — 87 lines)
  </read_first>
  <files>public/recipe.html</files>
  <action>
Inside public/recipe.html's `<script type="module">` block (the one added by plan 02-01), replace the hardcoded `const drink = RECIPES.negroni;` bootstrap with the following pipeline. Keep all existing imports; add `getFavorites` and an explicit `import` of `orderedIds` if not already imported.

1. **Constants at module scope:**
   ```js
   const LAST_VIEWED_KEY = 'cocktail-recipe-last-viewed-v1';
   const ROLE_RENAME = {
     'Sour':      'CITRUS',
     'Sweetener': 'SWEET',
   };
   function renameRole(role) {
     if (!role) return '';
     return (ROLE_RENAME[role] || role).toUpperCase();
   }
   ```

2. **resolveDrinkId()** — deterministic fallback chain, pure function:
   ```js
   function resolveDrinkId() {
     const params = new URLSearchParams(location.search);
     const idParam = params.get('id');
     if (idParam && RECIPES[idParam]) return idParam;
     try {
       const last = localStorage.getItem(LAST_VIEWED_KEY);
       if (last && RECIPES[last]) return last;
     } catch (_) {}
     return orderedIds('sour')[0]; // gin_sour
   }
   ```
   Priority order is LOCKED per RECIPE-02: URL id (if valid) > last-viewed (if valid) > first of sour.

3. **renderDrink(id)** — single entry point that (re)renders every part of the page for a given id. Must:
   - Look up `const drink = RECIPES[id]`. If missing, log a console.warn and return early (do not throw).
   - Update `#recipe-title.textContent = drink.name`
   - Update `#recipe-family.textContent = drink.family.toUpperCase()`
   - Clear `#recipe-pie` of ALL children EXCEPT the `#slot-labels` div (that div must be preserved — plan 02-04 will use it). Implementation: `pieEl.querySelectorAll('svg').forEach(el => el.remove())` — only remove SVGs, leave the slot-labels div in place. Then `pieEl.appendChild(renderPie(drink))`. (`renderPie` returns an SVG element.) Ensure the newly-inserted SVG is BEHIND the slot-labels div in DOM order: after append, move `#slot-labels` to be the last child via `pieEl.appendChild(slotLabelsEl)`.
   - Clear `#recipe-icons` (`iconRow.innerHTML = ''`) and rebuild: for each `ext` in `drink.externals`, append `externalIcon(ext.ing)`; for each `g` in `drink.garnish`, append `garnishIcon(g)`.
   - Clear `#recipe-card` (`card.innerHTML = ''`) and rebuild using the SAME addRow helper from plan 02-01, BUT the `role` argument MUST now pass through `renameRole(...)` instead of `role.toUpperCase()`. Specifically:
     ```js
     if (s.bl) addRow(renameRole(s.bl.role || 'Base'),     ING[s.bl.ing]?.label || s.bl.ing, s.bl.ml+' ml');
     if (s.br) addRow(renameRole(s.br.role || 'Sub-base'), ING[s.br.ing]?.label || s.br.ing, s.br.ml+' ml');
     if (s.tl) addRow(renameRole(s.tl.role || 'Sour'),     ING[s.tl.ing]?.label || s.tl.ing, s.tl.ml+' ml');
     if (s.tr) for (const it of items) addRow(renameRole(it.role || 'Sweetener'), ING[it.ing]?.label || it.ing, it.ml+' ml');
     for (const ext of drink.externals) addRow(renameRole(ext.role || 'Seasoning'), ING[ext.ing]?.label || ext.ing, ext.note || 'dash', 'rc-extra');
     for (const g   of drink.garnish)   addRow('GARNISH', g.label || g.type, '', 'rc-garnish');
     ```
   - Update `#recipe-method.textContent = drink.method || ''`
   - Update swap note: `const m = meta(id); document.getElementById('recipe-swap').textContent = m?.swap ? ('swap: ' + m.swap) : ''`
   - Update the ★ icon: `favBtn.textContent = isFavorite(id) ? '★' : '☆'`; also `favBtn.dataset.favorite = String(isFavorite(id))` for CSS hooks.
   - Active tab: `document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.family === drink.family))`. (Active styling is already defined in 02-01's CSS; this is just class toggling.)
   - Persist: `try { localStorage.setItem(LAST_VIEWED_KEY, id); } catch(_) {}`.
   - Current-id state: store on a module-scope `let currentId = null` that `renderDrink` updates BEFORE doing work (so the fav click handler can read it synchronously).

4. **Favorite button wiring:**
   ```js
   const favBtn = document.getElementById('fav-btn');
   favBtn.addEventListener('click', (e) => {
     e.preventDefault();
     if (!currentId) return;
     toggleFavorite(currentId);
     // UI update will fire via onChange below; also do immediate local refresh for responsiveness:
     favBtn.textContent = isFavorite(currentId) ? '★' : '☆';
     favBtn.dataset.favorite = String(isFavorite(currentId));
   });
   onChange(() => {
     if (!currentId) return;
     favBtn.textContent = isFavorite(currentId) ? '★' : '☆';
     favBtn.dataset.favorite = String(isFavorite(currentId));
   });
   ```
   Do NOT write to `localStorage['cocktail-favorites-v1']` directly — go through `toggleFavorite`.

5. **Boot:**
   ```js
   renderDrink(resolveDrinkId());
   ```
   No polling, no timers, no URL watching yet — plan 02-03 will add the navigation that re-invokes renderDrink(newId).

6. **Tab buttons MUST NOT be wired in this plan.** Plan 02-03 owns tab navigation. If plan 02-01 gave them click handlers (it should not have — re-check), they stay no-op here.

7. **Prev/next buttons stay disabled** — plan 02-03 enables them.

8. **CSS tweak (tiny):** add a `.fav-btn[data-favorite="true"] { color: #FFE347 }` rule inside the existing `<style>` block so the ★ appears in lemon-yellow when favorited. Keep the default color (`color: var(--muted)` or similar) for `☆`.

CRITICAL:
- Do NOT change storage schemas. Favorites go through favorites.js. Last-viewed key is literally `'cocktail-recipe-last-viewed-v1'` — no other key name is acceptable.
- Do NOT mutate `drink.slots[x].role` in memory — only the DOM text is rewritten (per RECIPE-08 "storage keys unchanged"). Use `renameRole()` at the call site only.
- Handle the `RECIPES[bogus_id]` case: if URL gives `?id=foobar`, `resolveDrinkId` rejects it and moves to the next step in the chain. If ALL three steps fail somehow (shouldn't — `orderedIds('sour')[0]` is always `gin_sour`), `renderDrink` must early-return, not crash.
- The drinkId → DOM update path is idempotent: calling `renderDrink('negroni')` twice must produce the same DOM both times (no duplicated icons, no stacked SVGs). That is why you clear before rebuilding every section.
  </action>
  <verify>
    <automated>
bash -c '
set -e
F=public/recipe.html
grep -q "cocktail-recipe-last-viewed-v1" "$F" || { echo "missing last-viewed key"; exit 1; }
grep -q "new URLSearchParams" "$F" || { echo "missing URLSearchParams usage"; exit 1; }
grep -q "toggleFavorite" "$F" || { echo "missing toggleFavorite wiring"; exit 1; }
grep -q "isFavorite" "$F" || { echo "missing isFavorite usage"; exit 1; }
grep -q "onChange" "$F" || { echo "missing onChange subscription"; exit 1; }
grep -q "renameRole" "$F" || { echo "missing renameRole helper"; exit 1; }
grep -q "CITRUS" "$F" || { echo "missing CITRUS rename (RECIPE-08)"; exit 1; }
grep -q "SWEET" "$F"  || { echo "missing SWEET rename (RECIPE-08)"; exit 1; }
grep -vq "localStorage\.setItem(.cocktail-favorites-v1" "$F" && echo "ok: no direct favorites write" || { echo "FORBIDDEN: recipe.html writes favorites key directly — must go through favorites.js"; exit 1; }
grep -q "function resolveDrinkId" "$F" || { echo "missing resolveDrinkId function"; exit 1; }
grep -q "function renderDrink"    "$F" || { echo "missing renderDrink function"; exit 1; }
# Confirm there is no leftover hardcoded-negroni bootstrap:
grep -q "RECIPES\.negroni" "$F" && { echo "FORBIDDEN: hardcoded RECIPES.negroni still present"; exit 1; } || true
echo OK
'
    </automated>
  </verify>
  <done>
    - `/recipe.html?id=negroni&family=stirred` renders Negroni in a browser.
    - `/recipe.html?id=gin_sour&family=sour` renders Gin Sour and its rows show CITRUS and SWEET (not SOUR / SWEETENER).
    - `/recipe.html` with no params reads `cocktail-recipe-last-viewed-v1`; if empty, shows gin_sour.
    - After a visit, `localStorage.getItem('cocktail-recipe-last-viewed-v1')` returns the current id.
    - Tapping ★ flips the glyph and writes `cocktail-favorites-v1`; refreshing preserves it; toggling in another tab updates this tab (onChange cross-tab via storage event).
    - No direct `setItem('cocktail-favorites-v1', ...)` calls in recipe.html.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 2: Human verify routing, favorite, last-viewed, nomenclature</name>
  <what-built>
    URL-driven render, favorite toggle, last-viewed persistence, and "sour"→"citrus" / "sweetener"→"sweet" render-layer rename.
  </what-built>
  <how-to-verify>
    From the repo root, run `python3 -m http.server 8000` if not already running.

    1. Visit http://localhost:8000/public/recipe.html?id=negroni&family=stirred — confirm Negroni renders. Row roles show BASE / ANCHOR / ACCENT. Stirred tab is visually active.
    2. Visit http://localhost:8000/public/recipe.html?id=gin_sour&family=sour — confirm Gin Sour renders. Row roles MUST show BASE / CITRUS / SWEET (not SOUR / SWEETENER). Sour tab is visually active.
    3. In devtools Application → LocalStorage, confirm `cocktail-recipe-last-viewed-v1` = `gin_sour`.
    4. Visit http://localhost:8000/public/recipe.html (no params) — should render Gin Sour (last viewed).
    5. Delete the last-viewed key from devtools, reload with no params — should still render Gin Sour (first sour fallback).
    6. Visit http://localhost:8000/public/recipe.html?id=GARBAGE_BAD_ID — should NOT white-screen; falls through to last-viewed or gin_sour.
    7. Tap the top-right ☆ — it should flip to a yellow ★. Reload — still yellow ★. Devtools LocalStorage `cocktail-favorites-v1` contains the id. Tap again — unfavorites and key removes the id.
    8. Open a second tab with `/recipe.html?id=negroni&family=stirred`, favorite Negroni there, then click back into the first tab — the ★ should update without a manual refresh (onChange via storage event).
  </how-to-verify>
  <resume-signal>Type "approved" if all seven behaviors work, or paste the failing step(s) for a revision.</resume-signal>
</task>

</tasks>

<verification>
- `grep -c "renameRole" public/recipe.html` ≥ 4 (helper + ≥3 call sites)
- No write to `cocktail-favorites-v1` outside favorites.js
- Last-viewed key is exactly `cocktail-recipe-last-viewed-v1`
- RECIPE-02, RECIPE-06, RECIPE-07, RECIPE-08 all observably satisfied by the human smoke steps.
</verification>

<success_criteria>
- URL params drive the render; fallback chain is id > last-viewed > gin_sour.
- Favorite star toggles real state via favorites.js (no direct localStorage writes), persists, and reflects cross-tab changes.
- Last-viewed key is written on every view.
- Roles rendered as CITRUS / SWEET while data remains 'Sour' / 'Sweetener'.
- Ready for plan 02-03 to add prev/next + swipe + tab switching on top of `renderDrink(id)`.
</success_criteria>

<output>
After completion, create `.planning/phases/02-recipe-view/02-02-SUMMARY.md`.
</output>
