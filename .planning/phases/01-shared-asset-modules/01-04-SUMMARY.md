---
phase: 01-shared-asset-modules
plan: 04
subsystem: shared-assets/favorites
tags: [favorites, localStorage, modules, shared-asset]
requirements: [ASSET-04]
requirements_addressed: [ASSET-04]
dependency_graph:
  requires: []
  provides:
    - "public/assets/favorites.js — getFavorites, isFavorite, toggleFavorite, clearFavorites, onChange, STORAGE_KEY"
  affects: []
tech_stack:
  added: []
  patterns:
    - "native ES module (no bundler)"
    - "localStorage-backed state with defensive read (malformed / non-array → [])"
    - "cross-tab sync via native window 'storage' event"
    - "same-tab sync via window CustomEvent('favorites-change')"
    - "subscribers receive sliced copies (no internal-state mutation)"
key_files:
  created:
    - "public/assets/favorites.js (87 lines)"
  modified: []
decisions:
  - "Storage key: cocktail-favorites-v1 (versioned so future schema changes do not collide)"
  - "No debounce/coalescing of writes — toggles are rare user-driven clicks"
  - "No dedupe/sort — toggle is idempotent; duplicate entries from corrupted storage get cleared on next toggle of the same id"
  - "_write silently swallows quota/storage-disabled errors so UI code never has to try/catch toggles; favorites become ephemeral in that degraded case"
  - "onChange returns an unsubscribe function (not a subscription id) for symmetry with standard addEventListener idioms"
metrics:
  duration: "~3 min"
  completed: "2026-04-20"
  tasks: 1
  files: 1
---

# Phase 01 Plan 04: Favorites Module Summary

Shared favorites API at `public/assets/favorites.js` — localStorage-backed, 87 lines, zero dependencies, native ES module ready to be imported by both the recipe view (Phase 2 star toggle) and family view (Phase 3 star rings + favorites bottom sheet).

## What Was Built

**`public/assets/favorites.js`** — a single self-contained module exposing:

| Export | Behavior |
|--------|----------|
| `STORAGE_KEY` | Constant `'cocktail-favorites-v1'` |
| `getFavorites()` | Returns `string[]` of drink ids (always an array; `[]` on empty/malformed/non-array) |
| `isFavorite(id)` | Boolean membership check |
| `toggleFavorite(id)` | Flips state, writes, broadcasts; returns the new boolean |
| `clearFavorites()` | Empties list, writes, broadcasts |
| `onChange(cb)` | Subscribes to BOTH same-tab CustomEvent and cross-tab `storage` event; returns an unsubscribe fn |

Internal helpers (`_read`, `_write`, `_broadcast`) are not exported.

## Invariants Tested (16/16 pass)

Automated node-shim verify (localStorage + window + CustomEvent shimmed):

1. `STORAGE_KEY === 'cocktail-favorites-v1'`
2. Empty initial state → `[]`
3. `toggleFavorite` returns `true` on add
4. `isFavorite` true after add
5. localStorage reflects the new JSON-encoded array
6. Second toggle adds a second id (order preserved)
7. `toggleFavorite` returns `false` on remove
8. Removed id is gone, other ids preserved
9. `onChange` fires once per same-tab toggle
10. Callback receives the new favorites array as its argument
11. A synthetic `storage` event (cross-tab simulation) triggers the callback
12. `unsubscribe()` stops further callbacks
13. `clearFavorites()` empties storage
14. `clearFavorites()` broadcasts the empty array to subscribers
15. Malformed JSON in storage → `getFavorites()` returns `[]` (no throw)
16. Non-array JSON in storage (e.g. `{"a":1}`) → `getFavorites()` returns `[]`

## Cross-Tab Note

Real cross-tab propagation requires a browser (native `storage` event fires only on localStorage writes from *other* tabs). The node verify exercises the handler path with a synthetic storage event, confirming the listener is wired correctly and calls back with fresh state. Browser-level verification belongs to downstream UI plans where the module is actually imported.

## Deviations from Plan

None — plan executed exactly as written. The module matches the reference implementation in the plan's `<action>` block verbatim (modulo formatting), and all acceptance-criteria grep patterns + the 16-invariant verify script pass.

## Commits

- `6a283cd` feat(01-04): add shared favorites localStorage API module

## Self-Check: PASSED

- FOUND: public/assets/favorites.js
- FOUND: 6a283cd in git log
- FOUND: all 8 acceptance grep patterns
- FOUND: 16/16 behavioral invariants pass
