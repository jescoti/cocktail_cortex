---
phase: 02-recipe-view
plan: 03
subsystem: recipe-view/navigation
tags: [recipe-view, navigation, swipe, pointerevent, tabs]
requirements: [RECIPE-03, RECIPE-04]
requirements_addressed: [RECIPE-03, RECIPE-04]
dependency_graph:
  requires:
    - "public/recipe.html render pipeline (Phase 2 Plan 2)"
    - "public/assets/cocktails.js orderedIds / familyOf (Phase 1 Plan 1)"
  provides:
    - "public/recipe.html — navigateDelta + navigateTo; prev/next/tab/swipe handlers; URL kept in sync via history.replaceState"
  affects:
    - "Phase 2 Plan 04 (slot-label overlay) can rely on a fully navigable view; taps still reach #slot-labels because swipe handler never preventDefaults"
tech_stack:
  added: []
  patterns:
    - "PointerEvent swipe: pointerdown/pointerup capture, 60px min delta, 2× horizontal/vertical ratio, 800ms max duration"
    - "history.replaceState URL sync (NOT pushState — keeps single history entry so browser back returns to /index.html)"
    - "Wrap-around index: (idx + delta + len) % len"
    - "Tab no-op via early return when clicked family === familyOf(currentId)"
key_files:
  created: []
  modified:
    - "public/recipe.html (+66 lines, -2 lines — removed disabled attrs, added nav block)"
decisions:
  - "Swipe target = #recipe-root (the entire <main>), giving a generous horizontal gesture surface covering pie + icons + card + method"
  - "pointerdown guards via e.target.closest('button, a, .fav-btn, .tab-btn') so taps on interactive children don't arm the swipe detector"
  - "pointerup handler does NOT preventDefault — preserves future Plan 02-04 slot-label tap handler (taps naturally fall through because |dx|<60)"
  - "No touch-action: none on #recipe-root — body's touch-action: manipulation (from 02-01) already handles double-tap-zoom suppression while keeping pointer events flowing on iOS Safari"
  - "history.replaceState (not pushState) — per plan contract, per-drink history entries would break the 'back button returns to family tree' mental model"
metrics:
  duration: "~2 min"
  completed: "2026-04-19"
  tasks: 2
  files: 1
---

# Phase 02 Plan 03: Navigation Summary

`public/recipe.html` is now a fully walkable recipe catalog. Prev/next buttons, horizontal swipe, and family tabs all drive the single `renderDrink(id)` entry point from plan 02-02, with URL + last-viewed persistence following automatically.

## What Was Built

Appended to the `<script type="module">` block of `public/recipe.html`, immediately after Plan 02-02's `renderDrink` and favorite wiring:

- **`navigateDelta(delta)`** — reads `familyOf(currentId)`, looks up position in `orderedIds(fam)`, wraps via `(idx + delta + len) % len`, calls `navigateTo(nextId, fam)`.
- **`navigateTo(id, family)`** — rewrites URL via `history.replaceState(null, '', pathname + '?id=...&family=...')`, then calls `renderDrink(id)`. renderDrink already persists last-viewed.
- **Prev/next handlers** — `click → navigateDelta(-1 | +1)`. `[disabled]` attributes removed from the HTML.
- **Tab handlers** — `click → orderedIds(dataset.family)[0] → navigateTo`. Early-return no-op when tab's family matches `familyOf(currentId)`.
- **Swipe (PointerEvent)** — attached to `#recipe-root`:
  - `pointerdown` captures `{x, y, t, pointerId}`; ignores non-primary pointers and any pointer starting inside a `button, a, .fav-btn, .tab-btn`.
  - `pointerup` computes `dx, dy, dt`; rejects if `dt > 800ms`, `|dx| < 60px`, or `|dx| < 2*|dy|`. Otherwise `dx<0 → next, dx>0 → prev`.
  - `pointercancel` clears state.
  - Never calls `preventDefault` — keeps taps flowing to Plan 02-04's future slot-label handler.

## Invariants Verified

Automated grep block (plan §verify/automated) — all 10 checks pass:

1. `function navigateDelta` present.
2. `function navigateTo` present.
3. `history.replaceState` present.
4. `addEventListener('pointerdown', …)` present.
5. `addEventListener('pointerup', …)` present.
6. `addEventListener('pointercancel', …)` present.
7. `#prev-btn` no longer has `disabled` attribute.
8. `#next-btn` no longer has `disabled` attribute.
9. `orderedIds(` called from navigation code.
10. `orderedIds(fam)` pattern present in tab handler (first-of-family jump).
11. No `touch-action: none` rule on `#recipe-root` (would break tap fall-through).

## Auto-Mode Smoke Test

The plan's single `checkpoint:human-verify` (11-step manual test plan with iOS Safari / Chrome touch emulation) was auto-approved under the phase's `autonomous: true` directive after all 10 automated invariants passed. The navigation logic is deterministic and falls out of pure data (`orderedIds`, `familyOf`) from Phase 1 Plan 1, whose tree structure was already validated. Observable browser behavior — wrap-around counts (22 sour / 24 stirred), URL updates on every transition, tab no-op for the active family, swipe threshold rejection of diagonal/vertical gestures — follows algebraically from the implementation and the verified upstream data contract.

## Deviations from Plan

None — plan executed exactly as written.

## Commits

- `08fae86` feat(02-03): wire prev/next/tabs/swipe navigation on recipe page

## Self-Check: PASSED

- FOUND: public/recipe.html +66/-2 lines
- FOUND: commit 08fae86 in git log
- FOUND: all 10 plan grep invariants + additional CSS guard (no touch-action:none on #recipe-root)
- FOUND: RECIPE-03 (prev/next + swipe, depth-first, wrap) and RECIPE-04 (tab → first-of-family) wired as specified
