---
phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada
plan: 03
subsystem: chrome
tags: [rebrand, favorites-sheet, chrome, touch-target, a11y]
requirements: [QA-09, QA-13]
dependency_graph:
  requires: [05-01, 05-02]
  provides:
    - "Brand-aligned bottom-nav + favorites-sheet chrome on index.html"
    - ">=44x44 hit target on .fav-sheet-close"
  affects:
    - public/index.html
tech_stack:
  added: []
  patterns:
    - "Brand palette tokens (#0a0a0a bg / #181613 panel / #2a2620 rule / #e8e4dc ink / #7a7268 muted / #e6d670 accent)"
    - "JetBrains Mono uppercase 0.14em letter-spacing for interactive chips"
    - "Playfair Display header accent"
    - "Transparent-bg outline buttons with color/border-color hover transitions"
    - "44x44 min touch targets on all tappable chrome"
key_files:
  created: []
  modified:
    - public/index.html
decisions:
  - "Extended rebrand scope to .tt-fav-btn (05-01 Task 4 pinned-tooltip star). It shared the slate palette and would have failed the plan's global 'zero slate colors' verification gate. Rebranded to match .tt-recipe-btn's transparent/warm-outline language; data-favorite='true' yellow state preserved."
  - "Used transparent backgrounds with border/color hover (instead of background-swap hover) to match the already-landed .tab-btn + tooltip vernacular."
  - "Added backdrop-filter blur(2px) on .fav-sheet-overlay to echo the modal-style treatment on recipe.html; degrades gracefully where unsupported."
metrics:
  duration: "~5 min"
  completed: "2026-04-20"
  tasks: 2
  files_modified: 1
---

# Phase 5 Plan 3: Chrome Rebrand Summary

Rebranded the bottom-nav (RECIPES + FAVORITES heart) and the full favorites bottom-sheet on public/index.html from the slate developer-default palette (#1a1a24 / #2a2a3a / #3a3a4f / #15151e / #252533) to the site's warm paper/ink brand language, and enlarged the favorites-sheet close-X to a ≥44×44 hit target.

## What shipped

- **.tt-recipe-btn:** transparent bg, 1px #2e2a24 border, JetBrains Mono uppercase 0.72rem/0.14em, min-height 44px, color/border-color hover.
- **.tt-fav-btn** (opportunistic extension — see Deviations): same transparent/outline treatment; yellow `data-favorite="true"` state preserved.
- **.bottom-nav:** background #0a0a0a, 1px #2a2620 top rule, 10px 14px padding.
- **.bn-btn, .bn-chip:** transparent bg, #a89e8c → #e8e4dc hover, mono uppercase, min 44×44.
- **.bn-chip.bn-fav** (and `[aria-label="Open favorites"]` fallback): accent yellow #e6d670, hover #FFE347 — echoes the favorite-star glow.
- **.fav-sheet:** #181613 panel, #e8e4dc ink, #2a2620 rule, 14px radius top, DM Sans body. Added `backdrop-filter: blur(2px)` on overlay.
- **.fav-sheet-head h3:** Playfair Display 1.15rem, #fbf6ee.
- **.fav-sheet-close:** transparent, #a89e8c, `min-width: 44px; min-height: 44px; padding: 10px` — the QA-13 fix.
- **.fav-row:** min-height 48px, DM Sans 0.95rem, #1f1c17 hover, #2a2620 divider.
- **.fav-empty:** JetBrains Mono uppercase 0.78rem, #7a7268.
- **.fav-clear-btn:** added explicit mono/outline rule (previously falling back to slate defaults); warm red hover (#ffb0a0 / #5a3530).

## Verification

- `grep -nE "#1a1a24|#3a3a4f|#2a2a3a|#252533|#15151e" public/index.html` → **0 matches** (all slate colors purged, including the tt-fav-btn carried over from 05-01).
- `grep -c "min-width: 44px" public/index.html` → **3** (.tt-fav-btn + .bn-btn/.bn-chip + .fav-sheet-close).
- `.bottom-nav { ... background: #0a0a0a }` → present.
- `.fav-sheet { ... background: #181613 }` → present.
- `.fav-sheet-close { ... min-width: 44px ... min-height: 44px }` → present.
- `.bn-chip.bn-fav` → present (2 occurrences: base + hover).
- `.fav-clear-btn` → present (2 occurrences: base + hover).
- Playfair Display referenced in .fav-sheet-head h3.
- recipe.html carries zero slate colors (sanity-checked — no modification needed).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] Extended rebrand to .tt-fav-btn (pinned-tooltip star)**

- **Found during:** Pre-edit grep of slate colors across index.html.
- **Issue:** `.tt-fav-btn` (landed in 05-01 Task 4 at lines 305–316) used the same `#2a2a3a` / `#3a3a4f` slate defaults as the rules this plan was rebranding. The plan's global acceptance criterion "`grep -nE "#1a1a24|#3a3a4f|#2a2a3a|#252533" public/index.html` returns ZERO matches" would have failed, and the pinned-tooltip would have visually clashed with its sibling `.tt-recipe-btn`.
- **Fix:** Rewrote `.tt-fav-btn` to use `background: transparent; border: 1px solid #2e2a24; color: #e4dcc8` with the same color/border-color hover transitions as `.tt-recipe-btn`. Preserved the 44×44 touch target and the `data-favorite="true"` yellow (#FFE347) state from 05-01.
- **Files modified:** public/index.html
- **Commit:** 5cfd8ec

## Commits

- `5cfd8ec` — feat(05-03): rebrand bottom-nav + favorites-sheet to brand palette

## Self-Check: PASSED

- FOUND: public/index.html
- FOUND: commit 5cfd8ec
- FOUND: all verification greps (slate-count=0, min-width-44=3, bn-fav present, fav-clear present, Playfair present, fav-sheet bg #181613, bottom-nav bg #0a0a0a, fav-sheet-close has 44x44)
