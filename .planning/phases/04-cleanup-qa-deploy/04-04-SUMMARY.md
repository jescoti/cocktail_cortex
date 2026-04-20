---
phase: 04-cleanup-qa-deploy
plan: 04
completed: 2026-04-20
status: passed
requirements: [SHIP-05]
---

# Plan 04-04: Fly Staging Deploy — Summary

Deployed current HEAD to Fly.io after QA matrix passed (04-03) and blockers #1/#2 resolved.

## Deploy

- `fly deploy` — 2/2 machines (`e7841665a67158`, `91854d3ef44283`) updated via rolling strategy, both reached good state.
- App: `cocktail-cartography` in `sjc` region.
- URL: https://cocktail-cartography.fly.dev/
- DNS verified by `fly deploy` post-step.

## Smoke Results (SHIP-05)

| Endpoint | Status | Note |
|----------|--------|------|
| `GET /` | 200 | Serves `public/index.html` directly via express.static. |
| `GET /index.html` | 200 | Resolves after Dockerfile `COPY public/` fix. |
| `GET /recipe.html` | 200 | Same — public/ now shipped to Fly image. |
| `GET /viz/ingredient-pie/recipe-page.html` | 200 | Admin palette editor intact. |
| `GET /api/palette` | 200 | Returns `{"version":1,"palette":{"gin":{...}}}` — palette persistence workflow preserved. |

## Regressions caught in this plan

Initial deploy (first pass) exposed Blocker #2 (Fly image missing `public/`). Fixed Dockerfile + server.js, redeployed, smoke passed. Commit `e3beb97` + redeploy. See 04-QA-LOG.md.

## Next

Plan 04-05 — deploy to DreamHost prod.
