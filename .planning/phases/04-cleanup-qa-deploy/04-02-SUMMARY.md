---
phase: 04-cleanup-qa-deploy
plan: 02
subsystem: family-view-a11y
tags: [accessibility, color-contrast, cleanup, ship-03, ship-07]
requires:
  - RECIPE-05 luminance picker already live (Phase 2)
  - public/index.html Phase 3 bottom-nav layout intact
provides:
  - "public/index.html §9 a11y color bumps applied (footer fg + ml numeric)"
  - "public/index.html /map/ UI unlink complete (anchors stripped, URL reachable)"
  - "Verification record that RECIPE-05 luminance picker + --ml-num in recipe.html satisfy D-05"
affects:
  - public/index.html
tech-stack:
  added: []
  patterns:
    - "inline CSS color literals (index.html convention, not custom properties)"
    - "HTML comment as unlink breadcrumb (preserves footer div for layout)"
key-files:
  created: []
  modified:
    - public/index.html
decisions:
  - "D-05 contrast floor applied to index.html via two literal swaps (#4a4640→#6a6458, #d4c45a→#e6d670); no CSS variable refactor"
  - "D-15/D-16 /map/ UI retirement implemented by replacing anchor pair with explanatory HTML comment inside existing .site-footer div; /map/ directory + privacy/terms refs untouched"
  - "D3 LEMON fill constants at index.html:393 and :468 preserved — data-viz fills are out of scope per Plan §9 (text-only contrast bump)"
  - "RECIPE-05 luminance picker in recipe.html verified intact; NO extraction to pie.js per PATTERNS §4"
metrics:
  duration_seconds: 58
  completed: "2026-04-20T13:38:55Z"
  tasks: 3
  files_modified: 1
  commits: 2
---

# Phase 04 Plan 02: Family View A11y + /map/ Unlink Summary

Applied the two remaining Plan §9 text-contrast bumps to `public/index.html` (footer base text and ml-numeric tooltip value), stripped the `/map/` UI anchor tags from the site-footer while preserving the footer div for layout, and verified the luminance-based slot-label picker + `--ml-num: #e6d670` in `public/recipe.html` remain intact from Phase 2 (verify-only, no edits).

## Changes

### Task 1 — `.site-footer` base color bump (commit 27a82f6)

Single CSS literal swap inside the `.site-footer { … }` rule:

- `color: #4a4640` → `color: #6a6458`

The neighbouring `.site-footer a` rule was already `#6a6458` from a prior change and was left untouched, so the two rules now match and the base text meets the D-05 contrast floor. `#6a6458` now appears 6 times in the file; `#4a4640` appears 0 times.

### Task 2 — `.tt-ml` bump + `/map/` UI unlink (commit 242e33d)

Two scoped edits:

1. `.tooltip .tt-ml { … color: #d4c45a … }` → `color: #e6d670` (single-line rule around L67).
2. Inside `<div class="site-footer">` (around L367), the two anchor tags (`<a href="/map/">Cocktail Map</a> · <a href="/map/about.html">About</a>`) replaced with the HTML comment `<!-- UI links retired this milestone per SHIP-07; /map/ remains reachable by URL -->`. Div tags kept intact so existing footer padding and flex layout remain.

Guard-rails verified post-edit:
- `const LEMON = '#d4c45a'` (L393 D3 tree-node fill) preserved — grep returns 1.
- `'#d4c45a'` total occurrences = 2 (LEMON constant + fruit_liqueur return at L468) — data-viz fills untouched.
- Zero `<a href="/map…">` anchors remain in the file.

### Task 3 — recipe.html luminance picker verification (no commit — zero file diff)

Confirmed pre-existing conditions from Phase 2 still hold in `public/recipe.html`:

| Check | Result |
|---|---|
| `function hexLuminance` defined | 1 |
| `function labelColorForHex` defined | 1 |
| `labelColorForHex(` total occurrences (def + call site) | 2 |
| `--ml-num: #e6d670` CSS custom property | 1 |
| Threshold return `hexLuminance(...) < 140 ? '#ffffff' : '#111111'` | 1 |
| `git diff --stat public/recipe.html` | empty (zero changes) |

No regression from Phase 2. RECIPE-05 / D-05 is satisfied by existing code; no extraction to `pie.js` performed (per PATTERNS §4).

## Acceptance

End-of-plan verification checks (all PASS):

- `grep -cE "\.tt-ml[^}]*color: #d4c45a" public/index.html` → 0
- `grep -c "color: #4a4640" public/index.html` → 0
- `grep -cE '<a [^>]*href="/map' public/index.html` → 0
- `grep -c "const LEMON = '#d4c45a'" public/index.html` → 1
- `git diff --stat public/recipe.html` → empty
- `git diff --stat` for index.html since plan start → 1 file changed (2 commits, 3 CSS + anchor-block lines modified)

## Requirements Completed

- **SHIP-03** — Plan §9 text contrast bumps applied to index.html; luminance label picker verified live in recipe.html.
- **SHIP-07** — `/map/` UI anchors removed from index.html; `public/map/` files untouched; privacy/terms unchanged.

## Deviations from Plan

None — plan executed exactly as written. No auto-fixes required. No architectural checkpoints hit. Task 3 produced no commit (explicit verify-only per plan; zero file diff by design).

## Known Stubs

None introduced.

## Threat Flags

None. Plan's threat register (T-04-01 accept, T-04-02 accept) holds — display-only CSS edits and anchor removal; no new input, script, or data surface.

## Commits

| # | Hash | Summary |
|---|---|---|
| 1 | 27a82f6 | `style(04-02): bump .site-footer color to #6a6458 for a11y contrast` |
| 2 | 242e33d | `style(04-02): bump tt-ml to #e6d670 and retire /map/ UI anchors` |

## Self-Check: PASSED

- FOUND: public/index.html (modified, 2 commits)
- FOUND: commit 27a82f6 (via `git log --oneline --all | grep 27a82f6`)
- FOUND: commit 242e33d (via `git log --oneline --all | grep 242e33d`)
- FOUND: .planning/phases/04-cleanup-qa-deploy/04-02-SUMMARY.md (this file)
- VERIFIED: public/recipe.html unchanged (`git diff --stat` empty)
