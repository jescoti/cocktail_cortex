---
phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada
plan: 04
subsystem: recipe-view
tags: [ipad, responsive, layout, media-query]
requirements: [QA-14]
dependency_graph:
  requires: [05-02, 05-03]
  provides:
    - "iPad-class (768-1180px) scaled recipe layout"
    - "Floating glass bottom-nav band, inset 20px from viewport bottom"
  affects:
    - public/recipe.html
tech_stack:
  added: []
  patterns:
    - "@media (min-width: 768px) and (max-width: 1180px) scoping for tablet layout"
    - "position:fixed + translateX(-50%) centering for a floating action band"
    - "rgba background + backdrop-filter blur for glass-band chrome"
    - "body padding-bottom reservation to prevent last-row overlap with fixed band"
key_files:
  created:
    - .planning/phases/05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada/05-04-SUMMARY.md
  modified:
    - public/recipe.html
decisions:
  - "Range chosen as 768-1180px: catches iPad mini (768), iPad / iPad Air (810/820), iPad Pro 11\" portrait (834), and iPad Pro 12.9\" portrait (1024). The 1180 upper bound hands iPad Pro 11\" landscape (1194) off to desktop — a deliberate call-out in the plan."
  - "Bottom-nav promoted to position:fixed ONLY inside the tablet range. Phone (<768) and desktop (>1180) keep the original flex-child layout, ensuring zero regression to already-signed-off phone/desktop QA."
  - "body { padding-bottom: 24px } paired with main's 48px bottom padding prevents the last recipe/method row from colliding with the fixed floating band while scrolling."
  - "Glass treatment (rgba(10,10,10,0.92) + backdrop-filter blur(6px)) mirrors the .fav-sheet-overlay language landed in 05-03, keeping the design vocabulary coherent across modal/floating surfaces."
metrics:
  duration: "~3 min"
  completed: "2026-04-20"
  tasks: 1
  files_modified: 1
---

# Phase 5 Plan 4: iPad Layout Summary

One-liner: Added a `@media (min-width: 768px) and (max-width: 1180px)` block to public/recipe.html that scales main/pie/typography up for iPad-class viewports and promotes `.bottom-nav` to a centered floating glass band inset 20px from the viewport bottom, closing QA-14 without touching phone or desktop layouts.

## What Changed

Single append to `public/recipe.html`, immediately before `</style>` at line ~300. New block:

- `body` gets `padding-bottom: 24px` to reserve space under the fixed band.
- `main#recipe-root` widens from 520→680px max-width with `padding: 24px 32px 48px`.
- `#recipe-title` 1.8rem → 2.4rem; `#recipe-family` 11px → 12px.
- `.pie-wrap` max-width 260 → 340px.
- `.icon-row`, `.recipe-card`, `.rc-role/.rc-name/.rc-amt`, `.method-row`, `.tab-btn` all scaled up.
- `.bottom-nav` becomes `position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); max-width: 620px; width: calc(100% - 48px); border-radius: 10px;` with `rgba(10,10,10,0.92)` bg + `backdrop-filter: blur(6px)` + `box-shadow: 0 8px 32px rgba(0,0,0,0.5)`.
- `.nav-btn` bumps to `font-size: 0.78rem; min-height: 48px`.

## Verification

Automated grep gate passed:

```
grep -qE "@media \(min-width: 768px\) and \(max-width: 1180px\)" public/recipe.html \
  && grep -qE "max-width:\s*680px" public/recipe.html \
  && grep -q "backdrop-filter" public/recipe.html \
  && grep -qE "bottom:\s*20px" public/recipe.html \
  && echo PASS
→ PASS
```

`backdrop-filter` now appears twice in recipe.html: once on the pre-existing `.fav-sheet-overlay` (05-01 work) and once on the new floating `.bottom-nav` band, as predicted in the plan verification.

Manual DevTools sweep (deferred to live review): 375 / 767 / 768 / 1024 / 1180 / 1181 / 1440. Phone and desktop paths untouched — the new rules are media-scoped so regressions are structurally impossible outside the 768-1180 range.

## Deviations from Plan

None — plan executed exactly as written.

## Commits

- `3503d5d` feat(05-04): add iPad media-query block (768-1180px) scaling pie/type/main + floating bottom-nav band

## Self-Check: PASSED

- public/recipe.html modified (+65 lines, verified by `git show --stat 3503d5d`)
- Commit `3503d5d` present in `git log --oneline`
- All four grep gates from plan `<verify>` returned PASS
