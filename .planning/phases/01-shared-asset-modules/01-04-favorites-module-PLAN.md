---
phase: 01-shared-asset-modules
plan: 04
type: execute
wave: 1
depends_on: []
files_modified:
  - public/assets/favorites.js
autonomous: true
requirements: [ASSET-04]
requirements_addressed: [ASSET-04]
tags: [favorites, localStorage, modules]

must_haves:
  truths:
    - "public/assets/favorites.js loads as a native ES module in the browser with no runtime errors"
    - "getFavorites() returns a string[] of drink ids, always an array (empty if no favorites stored or storage malformed)"
    - "isFavorite(id) returns boolean"
    - "toggleFavorite(id) flips state, writes to localStorage, returns the NEW boolean state, and dispatches a same-page change event"
    - "clearFavorites() empties the list, writes to localStorage, and dispatches a change event"
    - "onChange(cb) subscribes cb to BOTH the native `storage` event (cross-tab) AND an in-page CustomEvent (same-tab), and returns an unsubscribe function"
    - "Subscriber invoked with the new favorites array as its argument on any change"
    - "A toggle in tab A fires onChange callbacks in tab B through the native `storage` event (browser-enforced contract)"
    - "A toggle in the same tab fires onChange callbacks synchronously via the in-page CustomEvent"
  artifacts:
    - path: "public/assets/favorites.js"
      provides: "getFavorites, isFavorite, toggleFavorite, clearFavorites, onChange, STORAGE_KEY"
      min_lines: 60
      contains: "cocktail-favorites-v1"
  key_links:
    - from: "public/assets/favorites.js toggleFavorite"
      to: "window storage event + in-page CustomEvent"
      via: "localStorage.setItem triggers native storage event in OTHER tabs; manual dispatchEvent triggers in-page listeners in THIS tab"
      pattern: "localStorage\\.setItem|dispatchEvent"
---

<objective>
Create the favorites API module at `public/assets/favorites.js`. Small, standalone, localStorage-backed. This is the ONLY module new in Phase 1 without a direct source — the contract is defined in `PLAN-recipe-view-2026-04-19.md` §4.

Purpose: Both the family view (Phase 3 — star rings + favorites bottom sheet) and the recipe view (Phase 2 — top-right star toggle) need a shared favorites store. Cross-tab sync via the `storage` event; same-tab sync via an in-page CustomEvent so a toggle in one view reflects in other views open on the same page.

Output: `public/assets/favorites.js` with `getFavorites`, `isFavorite`, `toggleFavorite`, `clearFavorites`, `onChange`.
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
<!-- From PLAN-recipe-view-2026-04-19.md §4: -->

```js
// Storage key: 'cocktail-favorites-v1' → string[] of drink ids
export function getFavorites();
export function isFavorite(id);
export function toggleFavorite(id);   // returns new boolean state
export function clearFavorites();
export function onChange(cb);         // storage event + in-page dispatch
```

Storage contract:
  key:   'cocktail-favorites-v1'
  value: JSON.stringify(string[])     — array of drink ids (e.g. ["negroni","daiquiri"])
  shape: plain array only. If storage contains non-array (corruption, legacy format, null), treat as empty.

In-page event:
  name:   'favorites-change'
  target: window
  detail: { favorites: string[] }
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Create public/assets/favorites.js with full localStorage API</name>
  <files>public/assets/favorites.js</files>
  <read_first>
    - viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md (§4, lines 195-206)
    - .planning/codebase/CONVENTIONS.md (JS naming, 2-space indent)
  </read_first>
  <behavior>
    - `import { getFavorites, isFavorite, toggleFavorite, clearFavorites, onChange, STORAGE_KEY } from '/assets/favorites.js'` succeeds.
    - `STORAGE_KEY === 'cocktail-favorites-v1'`.
    - With no data in localStorage: `getFavorites()` returns `[]`.
    - With `localStorage['cocktail-favorites-v1'] = '["negroni","daiquiri"]'`: `getFavorites()` returns `['negroni','daiquiri']` (order preserved).
    - With malformed JSON: `getFavorites()` returns `[]` (no throw).
    - With non-array JSON (e.g. `'{"a":1}'`): `getFavorites()` returns `[]` (defensive).
    - `isFavorite('negroni')` returns true after toggle, false before.
    - `toggleFavorite('negroni')` twice returns `true` then `false`; localStorage reflects each state.
    - `clearFavorites()` empties; `getFavorites()` returns `[]` after.
    - `onChange(cb)`: cb invoked with `(favorites)` after every `toggleFavorite` and `clearFavorites` call in the same tab (via CustomEvent).
    - `onChange(cb)` returns an unsubscribe function; after calling it, cb is NOT invoked on further changes.
    - `onChange` listens to `window.addEventListener('storage', ...)` for cross-tab sync — simulated by firing a synthetic storage event in the verify script.
  </behavior>
  <action>
    Create `public/assets/favorites.js` as a native ES module. Structure:

    1. **Header comment**:
       ```js
       // Shared favorites API.
       // Storage: localStorage['cocktail-favorites-v1'] → JSON-encoded string[] of drink ids.
       // Change propagation:
       //   cross-tab: native `storage` event on window (browser-dispatched on localStorage writes from other tabs).
       //   same-tab:  CustomEvent('favorites-change', { detail: { favorites } }) dispatched on window after every write.
       ```

    2. **Constants**:
       ```js
       export const STORAGE_KEY = 'cocktail-favorites-v1';
       const EVENT_NAME = 'favorites-change';
       ```

    3. **Internal read/write helpers** (not exported):
       ```js
       function _read() {
         try {
           const raw = localStorage.getItem(STORAGE_KEY);
           if (!raw) return [];
           const parsed = JSON.parse(raw);
           return Array.isArray(parsed) ? parsed.slice() : [];
         } catch (_) {
           return [];
         }
       }

       function _write(arr) {
         try {
           localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
         } catch (_) {
           // storage quota exceeded or disabled — fail silently; favorites become ephemeral.
         }
         _broadcast(arr);
       }

       function _broadcast(arr) {
         try {
           window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { favorites: arr.slice() } }));
         } catch (_) {}
       }
       ```

    4. **Public API**:
       ```js
       export function getFavorites() {
         return _read();
       }

       export function isFavorite(id) {
         return _read().includes(id);
       }

       export function toggleFavorite(id) {
         const list = _read();
         const idx = list.indexOf(id);
         let nowFavorite;
         if (idx === -1) { list.push(id); nowFavorite = true; }
         else            { list.splice(idx, 1); nowFavorite = false; }
         _write(list);
         return nowFavorite;
       }

       export function clearFavorites() {
         _write([]);
       }

       export function onChange(cb) {
         // Same-tab: our CustomEvent.
         const inPageHandler = (e) => {
           const favs = (e && e.detail && Array.isArray(e.detail.favorites)) ? e.detail.favorites : _read();
           try { cb(favs); } catch (_) {}
         };
         // Cross-tab: browser-dispatched storage event.
         const storageHandler = (e) => {
           if (e.key !== STORAGE_KEY && e.key !== null) return;   // null fires on clear()
           try { cb(_read()); } catch (_) {}
         };
         window.addEventListener(EVENT_NAME, inPageHandler);
         window.addEventListener('storage', storageHandler);
         return function unsubscribe() {
           window.removeEventListener(EVENT_NAME, inPageHandler);
           window.removeEventListener('storage', storageHandler);
         };
       }
       ```

    Use 2-space indentation (per CONVENTIONS.md).

    Design notes (embed as inline comments in the code):
    - We do NOT debounce or coalesce writes; favorite toggles are rare (user-driven clicks).
    - We do NOT sort or dedupe; toggle is idempotent by design. If somehow the list contains duplicates (e.g. corrupted storage), subsequent toggle will remove only the first occurrence. That's acceptable for this small API.
    - We intentionally `slice()` the array in `_read()` and in `_broadcast` so subscribers cannot mutate our internal state.
  </action>
  <verify>
    <automated>cd /Users/cotarij/code_repos/cocktail_cartography && node --input-type=module -e "
      // localStorage + window shim for node.
      const mem = new Map();
      const listeners = { storage: [], 'favorites-change': [] };
      globalThis.localStorage = {
        getItem: (k) => mem.has(k) ? mem.get(k) : null,
        setItem: (k, v) => mem.set(k, String(v)),
        removeItem: (k) => mem.delete(k),
      };
      globalThis.window = {
        addEventListener: (name, cb) => { (listeners[name] = listeners[name] || []).push(cb); },
        removeEventListener: (name, cb) => { listeners[name] = (listeners[name] || []).filter(x => x !== cb); },
        dispatchEvent: (ev) => { (listeners[ev.type] || []).forEach(cb => cb(ev)); },
      };
      globalThis.CustomEvent = class CustomEvent {
        constructor(type, init) { this.type = type; this.detail = init && init.detail; }
      };

      import('./public/assets/favorites.js').then(m => {
        const checks = [];
        const push = (name, ok, actual) => checks.push([name, ok, actual]);

        push('STORAGE_KEY', m.STORAGE_KEY === 'cocktail-favorites-v1', m.STORAGE_KEY);
        push('empty initial', JSON.stringify(m.getFavorites()) === '[]', m.getFavorites());

        // toggle negroni on
        const afterToggle1 = m.toggleFavorite('negroni');
        push('toggle returns true on add', afterToggle1 === true, afterToggle1);
        push('isFavorite negroni true', m.isFavorite('negroni') === true, m.isFavorite('negroni'));
        push('localStorage has negroni', mem.get('cocktail-favorites-v1') === '[\"negroni\"]', mem.get('cocktail-favorites-v1'));

        // toggle daiquiri on
        m.toggleFavorite('daiquiri');
        push('two favorites', JSON.stringify(m.getFavorites()) === '[\"negroni\",\"daiquiri\"]', m.getFavorites());

        // toggle negroni off
        const afterToggle2 = m.toggleFavorite('negroni');
        push('toggle returns false on remove', afterToggle2 === false, afterToggle2);
        push('only daiquiri remains', JSON.stringify(m.getFavorites()) === '[\"daiquiri\"]', m.getFavorites());

        // same-tab onChange
        let lastSeen = null; let callCount = 0;
        const unsub = m.onChange((arr) => { lastSeen = arr; callCount++; });
        m.toggleFavorite('martini');
        push('onChange fired (same-tab)', callCount === 1, callCount);
        push('onChange received new list', JSON.stringify(lastSeen) === '[\"daiquiri\",\"martini\"]', lastSeen);

        // cross-tab: simulate a storage event
        listeners.storage.forEach(cb => cb({ key: 'cocktail-favorites-v1', newValue: '[\"x\"]' }));
        push('onChange fired (cross-tab storage event)', callCount === 2, callCount);

        // unsub
        unsub();
        m.toggleFavorite('gimlet');
        push('unsub stops callbacks', callCount === 2, callCount);

        // clearFavorites
        let clearSeen = null;
        const u2 = m.onChange((arr) => { clearSeen = arr; });
        m.clearFavorites();
        push('clearFavorites empties', JSON.stringify(m.getFavorites()) === '[]', m.getFavorites());
        push('clearFavorites broadcasts empty', JSON.stringify(clearSeen) === '[]', clearSeen);
        u2();

        // malformed storage
        mem.set('cocktail-favorites-v1', '{not json');
        push('malformed returns []', JSON.stringify(m.getFavorites()) === '[]', m.getFavorites());

        // non-array JSON
        mem.set('cocktail-favorites-v1', '{\"a\":1}');
        push('non-array returns []', JSON.stringify(m.getFavorites()) === '[]', m.getFavorites());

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
    - `public/assets/favorites.js` exists
    - `grep -q "export const STORAGE_KEY = 'cocktail-favorites-v1'" public/assets/favorites.js` succeeds
    - `grep -q "export function getFavorites" public/assets/favorites.js` succeeds
    - `grep -q "export function isFavorite" public/assets/favorites.js` succeeds
    - `grep -q "export function toggleFavorite" public/assets/favorites.js` succeeds
    - `grep -q "export function clearFavorites" public/assets/favorites.js` succeeds
    - `grep -q "export function onChange" public/assets/favorites.js` succeeds
    - `grep -q "addEventListener.*storage" public/assets/favorites.js` succeeds
    - `grep -q "CustomEvent" public/assets/favorites.js` succeeds
    - The automated verify block exits 0 (all 14+ invariants hold: roundtrip, toggle returns, cross-tab + same-tab events, unsubscribe, malformed-JSON resilience, non-array resilience)
  </acceptance_criteria>
  <done>
    `public/assets/favorites.js` exists; all 14+ behavioral invariants pass in the node shim; no other files touched.
  </done>
</task>

</tasks>

<verification>
1. Node verify script passes all invariants.
2. In a real browser, opening two tabs to any page that imports favorites.js would allow a toggle in tab A to trigger onChange subscribers in tab B via the native storage event — this is browser-enforced and the verify script exercises the handler with a synthetic event.
</verification>

<success_criteria>
- ASSET-04: `public/assets/favorites.js` exposes `getFavorites`, `isFavorite`, `toggleFavorite`, `clearFavorites`, `onChange` — verified with round-trips, cross-tab and same-tab dispatch, and malformed-storage resilience.
</success_criteria>

<output>
After completion, create `.planning/phases/01-shared-asset-modules/01-04-SUMMARY.md` covering:
- Final line count
- Summary of invariants tested (roundtrip, toggle return values, cross-tab event, same-tab CustomEvent, unsubscribe, malformed-JSON defense)
- Note: real cross-tab behavior requires a browser; node verify uses a synthetic storage event to exercise the handler path.
</output>
