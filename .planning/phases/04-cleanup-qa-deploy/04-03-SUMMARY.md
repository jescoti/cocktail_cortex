---
phase: 04-cleanup-qa-deploy
plan: 03
completed: 2026-04-20
status: passed
requirements: [SHIP-04]
---

# Plan 04-03: QA Test Matrix — Summary

Executed in-scope §10 rows and Phase 2/3 human-verify items via Chrome MCP against localhost, Fly staging, and DreamHost prod. Real-device (iOS Safari / Android Chrome) rows deferred to user post-deploy per their explicit direction: "test anything you can test locally with chrome, then deploy and I'll test from the other devices."

## Results

- **19 of 19 §10 rows dispositioned.** 6 OUT-OF-SCOPE (archetype page + /config + palette export — all deferred), 11 PASS, 2 deferred to user (real-device iOS/Android + swipe gestures).
- **9 Phase 2/3 rolled-in items.** 7 PASS via Chrome MCP, 2 deferred to user (375px visual + touch swipe).
- **2 blockers found and fixed in-phase** (see 04-QA-LOG.md Blocker Summary):
  1. Favorites sheet broken — DOM-order bug in index.html where the `<aside>` appeared after the script that queried it. Phase 3 verification missed this because it was code-inspection only.
  2. Fly image missing `public/` — SHIP-01 redirect target 404'd on Fly because Dockerfile didn't copy `public/` and server.js didn't mount it. Plans 04-01 and the plan-checker both missed the Docker/static-mount side.

## Files

- `.planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md` — full row-by-row disposition + blocker summary + deployments record + remaining user-only tests.

## Fixes applied this plan

- `server.js` — added `express.static(public)` mount.
- `Dockerfile` — added `COPY public/ ./public/`.
- `public/index.html` — moved `#favSheet` + `#favSheetOverlay` blocks before the classic `<script>` so getElementById wiring resolves.
- Committed as `e3beb97` (single atomic fix commit covering both regressions).

## Deployments triggered from this plan's completion

- Fly staging deploy — https://cocktail-cartography.fly.dev/ (all key routes 200).
- DreamHost prod deploy via `rsync public/` — https://cocktail-cartography.com/ live. File perms 644 verified. `/map/` URL reachable, zero UI links.

## Known deferred (to user, before the 2026-04-25 class)

Real iOS Safari + Android Chrome smoke on the live site, touch-swipe navigation behavior, full Chrome DevTools Lighthouse accessibility audit.
