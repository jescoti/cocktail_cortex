---
phase: 04-cleanup-qa-deploy
plan: 01
subsystem: infra
tags: [express, static-site, deploy, manifest, routing]

requires:
  - phase: 02-recipe-view
    provides: public/recipe.html with module asset imports
  - phase: 03-family-view-enhancements
    provides: public/index.html as canonical landing view
provides:
  - Root redirect now points to /index.html (SHIP-01)
  - recipe.html uses root-relative /assets/ imports matching index.html (SHIP-02, D-03)
  - Verified manifest.json + 4 icon PNGs + <link> wiring on both HTML pages (SHIP-02, D-04)
affects: [04-04-deploy-fly-staging, 04-05-deploy-dreamhost-prod]

tech-stack:
  added: []
  patterns:
    - "Root-relative /assets/* import convention applied uniformly across UI HTML pages"

key-files:
  created: []
  modified:
    - server.js
    - public/recipe.html

key-decisions:
  - "server.js: single-line redirect target swap; preserve /api/palette routes and static mount so Fly admin workflow keeps working"
  - "recipe.html: normalize ./assets/ → /assets/ (convention, not a bug fix; DreamHost serves both forms identically)"
  - "Task 3 verify-only: manifest.json + icon PNGs + <link> tags confirmed pre-existing per PATTERNS §Scope Reality Check; no files created"

patterns-established:
  - "Convention normalization as refactor commit: use refactor() type when behavior is unchanged"
  - "Verify-only tasks are legitimate plan tasks — do not fabricate or re-create artifacts PATTERNS marks as already-present"

requirements-completed: [SHIP-01, SHIP-02]

duration: 2min
completed: 2026-04-20
---

# Phase 04 Plan 01: Server Paths + Manifest Summary

**Express root redirect retargeted to /index.html and recipe.html asset imports normalized to root-relative /assets/ paths; manifest + icon wiring verified as pre-existing.**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-04-20T13:35:25Z
- **Completed:** 2026-04-20T13:38:00Z (approx.)
- **Tasks:** 3 (2 edits + 1 verify-only)
- **Files modified:** 2

## Accomplishments
- SHIP-01 landed: `GET /` on the Express server now redirects to `/index.html` (family view) instead of the admin palette editor. Fly staging continues to serve `/viz/ingredient-pie/recipe-page.html` via `express.static`, and `/api/palette` GET+PUT handlers are untouched — the palette-tuning admin workflow is preserved.
- SHIP-02 (asset paths) landed: all four ES module imports in `public/recipe.html` now use `/assets/…` root-relative, matching the convention already used in `public/index.html`.
- SHIP-02 (manifest+favicon) verified: `public/manifest.json` (theme_color `#0a0a0a`, icons 192+512), `public/favicon.png`, `public/icon-{180,192,512}.png`, and the three `<link rel="…">` tags in both HTML heads are all confirmed present. No files created.

## Task Commits

1. **Task 1: Change server.js root redirect target** — `bf45ecf` (fix)
2. **Task 2: Normalize recipe.html asset imports to /assets/** — `1fe2a9d` (refactor)
3. **Task 3: Verify manifest + favicon + icon wiring** — no commit (verify-only; zero file changes, per D-04/PATTERNS)

**Plan metadata:** will be added in final docs commit.

## Files Created/Modified
- `server.js` — line 40 redirect target changed from `/viz/ingredient-pie/recipe-page.html` to `/index.html`.
- `public/recipe.html` — four module import statements rewritten from `./assets/*.js` to `/assets/*.js`.

## Decisions Made
- Did not touch `/api/palette` GET/PUT, `express.json` body parser, or `express.static(__dirname)` — all critical to Fly admin workflow per D-01/D-02.
- Did not create or modify `public/manifest.json` or icon PNGs — PATTERNS §Scope Reality Check flagged them as already correct; verification-only posture respected.
- Did not touch anything under `viz/ingredient-pie/` — D-03 exempts it (Fly-only tree).

## Deviations from Plan

None — plan executed exactly as written. Task 3 is correctly designated verify-only and produced no changes; all automated checks (manifest JSON theme_color, icons 192+512 sizes, 4 icon files on disk, 3 `<link>` tags on each HTML page) passed on first inspection.

## Issues Encountered
None during task execution. A shell quoting note: one verify step with `!` operator inside inline `node -e` got escaped by zsh; moved the check to a `/tmp/claude/verify-manifest.js` file which ran cleanly. Not a deviation — just a shell-escaping idiosyncrasy during verification, not a code change.

## Verification

End-of-plan checks (from plan `<verification>` block):
- `node -c server.js` — OK.
- `grep -cE "from '\./assets/" public/recipe.html` — 0.
- `node -e "require('./public/manifest.json')"` — OK (JSON valid).
- `git diff --stat HEAD~2 HEAD` — exactly `server.js` (+1/-1) and `public/recipe.html` (+4/-4); manifest and icons show zero diff.

Task 3 acceptance:
- `manifest.json` parses; `theme_color === "#0a0a0a"`; icons sizes include 192 and 512.
- All four icon PNGs exist on disk.
- `public/index.html` and `public/recipe.html` each contain `rel="manifest"`, `rel="icon"`, `rel="apple-touch-icon"` in `<head>`.
- Zero new files created (`git status --short public/manifest.json public/*.png` clean aside from unrelated `.planning` files).

## User Setup Required
None — no external service configuration required.

## Next Phase Readiness
- Fly redeploy in plan 04-04 will pick up the server.js change; smoke test per D-11 will confirm `/` lands on family view and `viz/ingredient-pie/recipe-page.html` still loads.
- DreamHost rsync in plan 04-05 will pick up the recipe.html import normalization; no server-side change needed there (static only).
- Plan 04-02 (a11y bumps + /map/ unlink) can proceed in parallel — its file scope (`public/index.html`, possibly `public/assets/pie.js`) does not overlap with this plan's modified files.

## Self-Check: PASSED

- `server.js` exists: FOUND (modified).
- `public/recipe.html` exists: FOUND (modified).
- Commit `bf45ecf` exists: FOUND in git log.
- Commit `1fe2a9d` exists: FOUND in git log.
- `public/manifest.json`, `public/favicon.png`, `public/icon-{180,192,512}.png` all exist on disk (verified via ls).

---
*Phase: 04-cleanup-qa-deploy*
*Completed: 2026-04-20*
