---
phase: 02-recipe-view
plan: 03
type: execute
wave: 3
depends_on: [02-02]
files_modified:
  - public/recipe.html
autonomous: true
requirements: [RECIPE-03, RECIPE-04]
tags: [recipe-view, navigation, swipe, pointerevent, tabs]

must_haves:
  truths:
    - "The NEXT button advances one drink in depth-first tree order within the current family; wraps from the last drink back to the first"
    - "The PREV button retreats one drink; wraps from the first drink back to the last"
    - "A left-swipe gesture (horizontal, triggered by PointerEvent) acts as NEXT; a right-swipe acts as PREV — consistent with native horizontal-carousel conventions"
    - "Vertical scrolls (which do not exist on this portrait page but might be attempted) and small jitters DO NOT trigger navigation; swipe requires ≥60px horizontal delta AND horizontal ratio ≥ 2× vertical delta"
    - "Tapping the SOUR tab when viewing a stirred drink navigates to the first drink of the sour family (gin_sour); tapping STIRRED when viewing a sour drink navigates to manhattan"
    - "Tapping the currently-active tab is a no-op (no reload, no flicker)"
    - "Navigating via prev/next/swipe/tab updates the URL (history.replaceState) so a reload stays on the new drink and so back/forward maintain a single entry"
  artifacts:
    - path: "public/recipe.html"
      provides: "Prev/next button wiring, horizontal PointerEvent swipe on the illustration area + recipe card, tab switching to first-of-family, URL + last-viewed synced on every navigation"
      contains:
        - "pointerdown"
        - "pointerup"
        - "history.replaceState"
        - "orderedIds"
        - "id=\"prev-btn\""
        - "id=\"next-btn\""
  key_links:
    - from: "prev-btn/next-btn click"
      to: "renderDrink(newId)"
      via: "navigateDelta(+1|-1) → orderedIds → wrap index"
      pattern: "navigateDelta|navigate\\s*\\(.*[-+]1"
    - from: "illustration area pointer gesture"
      to: "navigateDelta"
      via: "pointerdown captures start X/Y; pointerup computes dx/dy; if |dx|≥60 and |dx|≥2*|dy|, dispatch"
      pattern: "pointerup"
    - from: "tab-btn click"
      to: "renderDrink(orderedIds(family)[0])"
      via: "tab handler reads data-family, jumps to first-of-family"
      pattern: "orderedIds\\(.*tab.*dataset|data-family"
---

<objective>
Wire the four navigation surfaces on `public/recipe.html`:

1. PREV / NEXT buttons in the bottom nav (cycle in depth-first tree order within the current family; wrap at ends).
2. Horizontal PointerEvent swipe on the illustration area and recipe card — swipe left = next, right = prev.
3. Top tabs (SOUR / STIRRED) — switch family; land on the first drink of the newly-selected family.
4. Keep URL and `localStorage['cocktail-recipe-last-viewed-v1']` in sync on every navigation (so refresh holds the new drink).

Purpose: Turn the single-page render from 02-02 into a walkable catalog. At the bar, a bartender should be able to tap next/swipe next without looking.

Output: mutated `public/recipe.html` with navigation bound.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/01-shared-asset-modules/01-01-SUMMARY.md
@.planning/phases/02-recipe-view/02-01-SUMMARY.md
@.planning/phases/02-recipe-view/02-02-SUMMARY.md
@public/recipe.html
@public/assets/cocktails.js

<interfaces>
<!-- Reminders of the APIs and state plan 02-02 left in place. -->

From ./assets/cocktails.js:
  orderedIds('sour')     -> 22-drink array, depth-first, starts 'gin_sour'
  orderedIds('stirred')  -> 24-drink array, depth-first, starts 'manhattan'
  familyOf(id)            -> 'sour' | 'stirred' | null
  RECIPES[id]             -> full recipe

State from plan 02-02 that exists in recipe.html module scope:
  currentId                  — let, updated by renderDrink
  function renderDrink(id)   — the single render pipeline (handles everything incl. tab-active class + last-viewed write)
  function resolveDrinkId()  — URL + fallback chain

DOM IDs that exist (from plan 02-01):
  #prev-btn (currently has `disabled` attribute — remove in this plan)
  #next-btn (currently has `disabled` attribute — remove in this plan)
  #family-btn (the center bottom-nav link — do NOT touch; already a plain <a href="/index.html">)
  #tab-sour, #tab-stirred (data-family attributes already set)
  #recipe-pie, #recipe-card — swipe surface

URL contract (locked):
  /recipe.html?id=<drink_id>&family=<sour|stirred>
  Query string is always rewritten via history.replaceState (NOT pushState — we do not want a per-drink history entry that breaks back-to-family-view).
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: navigateDelta + button + tab wiring + URL sync</name>
  <read_first>
    - public/recipe.html (the module script block — identify where renderDrink and currentId are defined; new code goes immediately after renderDrink)
    - public/assets/cocktails.js (lines 1–10 for export list; trust the 01-01 SUMMARY's orderedIds behavior)
  </read_first>
  <files>public/recipe.html</files>
  <action>
Inside the module `<script>` block of public/recipe.html, AFTER the `renderDrink` definition from plan 02-02, add the following.

1. **Remove `disabled` attributes from #prev-btn and #next-btn** in the HTML body (they were set by plan 02-01 as stubs).

2. **navigateDelta(delta):**
   ```js
   function navigateDelta(delta) {
     if (!currentId) return;
     const fam = familyOf(currentId);
     if (!fam) return;
     const list = orderedIds(fam);
     const idx = list.indexOf(currentId);
     if (idx < 0) return;
     const nextIdx = (idx + delta + list.length) % list.length;   // wrap
     const nextId = list[nextIdx];
     navigateTo(nextId, fam);
   }
   ```

3. **navigateTo(id, family):**
   ```js
   function navigateTo(id, family) {
     const fam = family || familyOf(id);
     // Update URL without creating a new history entry:
     const params = new URLSearchParams();
     params.set('id', id);
     if (fam) params.set('family', fam);
     history.replaceState(null, '', location.pathname + '?' + params.toString());
     renderDrink(id);
   }
   ```

4. **Button handlers:**
   ```js
   document.getElementById('prev-btn').addEventListener('click', () => navigateDelta(-1));
   document.getElementById('next-btn').addEventListener('click', () => navigateDelta(+1));
   ```

5. **Tab handlers:**
   ```js
   document.querySelectorAll('.tab-btn').forEach(btn => {
     btn.addEventListener('click', () => {
       const fam = btn.dataset.family;       // 'sour' | 'stirred'
       if (!fam) return;
       if (fam === familyOf(currentId)) return;   // no-op if already on that family
       const firstId = orderedIds(fam)[0];
       navigateTo(firstId, fam);
     });
   });
   ```

6. **Swipe gesture (PointerEvent) on the illustration + recipe card:**

   Attach listeners to `document.getElementById('recipe-root')` (the <main> wrapping pie + icons + card + method + swap). This gives a generous swipe target covering the whole viewport middle.

   ```js
   const swipeTarget = document.getElementById('recipe-root');
   const SWIPE_MIN_DX = 60;          // px
   const SWIPE_RATIO  = 2;           // |dx| must be >= SWIPE_RATIO * |dy|
   const SWIPE_MAX_MS = 800;         // ignore slow/sticky pointer

   let swipeStart = null;   // { x, y, t, pointerId }

   swipeTarget.addEventListener('pointerdown', (e) => {
     // Ignore non-primary pointers and anything over an interactive child (tabs, buttons, ★)
     if (!e.isPrimary) return;
     if (e.target.closest('button, a, .fav-btn, .tab-btn')) return;
     swipeStart = { x: e.clientX, y: e.clientY, t: performance.now(), pointerId: e.pointerId };
   });

   swipeTarget.addEventListener('pointerup', (e) => {
     if (!swipeStart || swipeStart.pointerId !== e.pointerId) { swipeStart = null; return; }
     const dx = e.clientX - swipeStart.x;
     const dy = e.clientY - swipeStart.y;
     const dt = performance.now() - swipeStart.t;
     swipeStart = null;
     if (dt > SWIPE_MAX_MS) return;
     if (Math.abs(dx) < SWIPE_MIN_DX) return;
     if (Math.abs(dx) < SWIPE_RATIO * Math.abs(dy)) return;   // reject diagonal / vertical
     // Left swipe (dx < 0) = NEXT; Right swipe (dx > 0) = PREV. Matches native horizontal carousel.
     navigateDelta(dx < 0 ? +1 : -1);
   });

   swipeTarget.addEventListener('pointercancel', () => { swipeStart = null; });
   ```

   **CRITICAL iOS Safari note:** do NOT add `touch-action: none` to `#recipe-root`. Body already has `touch-action: manipulation` from plan 02-01 which disables double-tap zoom but keeps pointer events flowing. `touch-action: none` would also block the ★ tap feedback and is overkill.

   **Illustration-bg tap for slot labels is plan 02-04's job.** Your swipe handler MUST NOT preventDefault on pointerdown — otherwise 02-04's tap handler will never fire. A tap is just a pointerdown → pointerup with |dx|<60; it will be ignored by swipe (naturally falls through) and picked up by plan 02-04's click handler.

7. **DO NOT touch** `#family-btn` (it stays a plain anchor to /index.html) or `#fav-btn` (plan 02-02 owns it) or `#slot-labels` / slot-label CSS (plan 02-04 owns them).

8. Keep the existing `renderDrink(resolveDrinkId())` boot call as the final statement — it stays the entry point.
  </action>
  <verify>
    <automated>
bash -c '
set -e
F=public/recipe.html
grep -q "function navigateDelta" "$F" || { echo "missing navigateDelta"; exit 1; }
grep -q "function navigateTo"    "$F" || { echo "missing navigateTo"; exit 1; }
grep -q "history.replaceState"   "$F" || { echo "missing history.replaceState"; exit 1; }
grep -q "addEventListener(.pointerdown" "$F" || { echo "missing pointerdown listener"; exit 1; }
grep -q "addEventListener(.pointerup"   "$F" || { echo "missing pointerup listener"; exit 1; }
grep -q "addEventListener(.pointercancel" "$F" || { echo "missing pointercancel listener"; exit 1; }
# Prev/next buttons should NOT be disabled any more:
grep -Eq "id=\"prev-btn\"[^>]*\sdisabled" "$F" && { echo "prev-btn still has disabled attr"; exit 1; } || true
grep -Eq "id=\"next-btn\"[^>]*\sdisabled" "$F" && { echo "next-btn still has disabled attr"; exit 1; } || true
grep -q "orderedIds(" "$F" || { echo "missing orderedIds usage in navigation"; exit 1; }
# Tab handler must call orderedIds with the selected family:
grep -Eq "orderedIds\([^)]*fam" "$F" || { echo "tab handler does not pick first-of-family via orderedIds(fam)"; exit 1; }
# touch-action: none must NOT be applied to recipe-root:
grep -Eq "#recipe-root[^{]*\{[^}]*touch-action:\s*none" "$F" && { echo "FORBIDDEN: touch-action:none on recipe-root breaks slot-label tap"; exit 1; } || true
echo OK
'
    </automated>
  </verify>
  <done>
    - Prev/next buttons cycle through orderedIds with wrap.
    - Swipe left = next, swipe right = prev, with 60px + 2× ratio threshold.
    - Tab click jumps to first of family; click on already-active tab is a no-op.
    - URL rewrites via history.replaceState (refresh stays on current drink, browser back returns to /index.html).
    - last-viewed key follows navigation because renderDrink already writes it.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 2: Human smoke test of navigation</name>
  <what-built>
    Prev/next buttons, horizontal swipe, tab switching.
  </what-built>
  <how-to-verify>
    From the repo root: `python3 -m http.server 8000` if not already running. Prefer iOS Safari or desktop Chrome with devtools "Touch" emulation for the swipe tests.

    1. Visit /public/recipe.html?id=gin_sour&family=sour — tap NEXT, should render `bees_knees`. URL should now show `?id=bees_knees&family=sour`.
    2. Reload — should still show bees_knees.
    3. Tap NEXT 21 more times — should wrap back to gin_sour (sour family has 22 drinks).
    4. Tap PREV from gin_sour — should wrap to `division_bell` (last sour in orderedIds).
    5. Tap the STIRRED tab — should land on `manhattan` (first stirred). URL family param updates. Tab visual state flips.
    6. Tap STIRRED again (already active) — nothing should happen.
    7. Swipe left on the pie — should advance to next drink.
    8. Swipe right — should go back.
    9. Short jitter swipe (<60px) — should NOT navigate. Diagonal swipe (dominantly vertical) — should NOT navigate.
    10. Tap the ★ — still works (should not trigger a swipe). Tap a tab — still works.
    11. Browser back button — should return to /index.html (not to a previous drink).
  </how-to-verify>
  <resume-signal>Type "approved" if all eleven behaviors work, or paste the failing step(s).</resume-signal>
</task>

</tasks>

<verification>
- Full navigation surface (buttons + swipe + tabs) wired; URL stays in sync; last-viewed follows.
- Swipe threshold rejects vertical/jittery gestures.
- Tab no-op when already active.
- Browser back returns to /index.html (history.replaceState, not pushState).
</verification>

<success_criteria>
- RECIPE-03 (prev/next + swipe, depth-first order, wrap) observably passes.
- RECIPE-04 (tab switch lands on first of family) observably passes.
- Plan 02-04 can now add slot-label overlay + yellow-bump polish on a fully navigable view.
</success_criteria>

<output>
After completion, create `.planning/phases/02-recipe-view/02-03-SUMMARY.md`.
</output>
