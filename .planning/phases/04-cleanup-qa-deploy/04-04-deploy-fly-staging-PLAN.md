---
phase: 04-cleanup-qa-deploy
plan: 04
type: execute
wave: 3
depends_on: [01, 02, 03]
files_modified: []
autonomous: false
requirements: [SHIP-05]
tags: [deploy, fly, staging, smoke-test]

must_haves:
  truths:
    - "Fly staging app is deployed from current HEAD and reachable at https://cocktail-cartography.fly.dev"
    - "GET https://cocktail-cartography.fly.dev/ redirects to /index.html (SHIP-01 payoff on live Fly)"
    - "https://cocktail-cartography.fly.dev/viz/ingredient-pie/recipe-page.html still loads (palette admin editor preserved per D-01)"
    - "GET /api/palette returns JSON (may be empty object `{}` if no overrides saved) — 200 response"
    - "Recipe view at https://cocktail-cartography.fly.dev/recipe.html?id=negroni&family=stirred renders with all assets loaded (no 404s in browser console)"
  artifacts:
    - path: "fly.toml"
      provides: "Fly deploy config (verify-only; not modified)"
      contains: "app = \"cocktail-cartography\""
  key_links:
    - from: "local HEAD"
      to: "Fly container"
      via: "fly deploy"
      pattern: "fly deploy"
    - from: "Fly /"
      to: "/index.html"
      via: "server.js redirect (SHIP-01)"
      pattern: "Location: /index.html"
---

<objective>
Deploy current HEAD to Fly.io staging and smoke-test per D-11 and D-13. Fly is the first deploy target because it exercises `server.js` (the file SHIP-01 modified) and the admin palette editor workflow — DreamHost is pure static and would not catch a server regression. No file modifications in this plan; all actions are deploy + verification commands.

Purpose: Confirm the SHIP-01 redirect change works in a container environment matching Fly prod, and confirm `viz/ingredient-pie/recipe-page.html` + `/api/palette` admin workflow still functions after the redirect edit.

Output: Successful `fly deploy`, passing smoke checks recorded inline in the task notes; no repo files changed.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md
@.planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md
@docs/DEPLOYMENT-GUIDE.md
@server.js
@fly.toml
</context>

<tasks>

<task type="checkpoint:human-action" gate="blocking">
  <name>Task 1: Run `fly deploy` and smoke-test the staging app</name>
  <what-built>
    Phase 4 code edits from plans 01 + 02 are merged; QA matrix (plan 03) is PASS. Ready to push to Fly staging. `fly.toml` and `Dockerfile` already exist at repo root per PATTERNS §5.
  </what-built>
  <how-to-verify>
    Precondition check:
    1. Confirm QA blocker list is empty: `cat .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md | grep -A5 "## Blocker Summary"` — the section should have no active blockers.
    2. Confirm working tree clean: `git status --short` shows no uncommitted source changes (planning docs ok).
    3. Confirm `fly auth whoami` succeeds (user is authenticated to Fly.io). If not, run `fly auth login` first.

    Deploy:
    4. From repo root, run: `fly deploy`
    5. Watch the build + release output; confirm it ends with "deployed successfully" (or equivalent).
    6. Run `fly status` — confirm at least one machine is running in `sjc` region.

    Smoke test (run these after `fly status` shows healthy):
    7. Redirect check: `curl -sI https://cocktail-cartography.fly.dev/ | head -5`
       Expect: `HTTP/2 302` (or similar) and `location: /index.html`.
    8. Index loads: `curl -sS -o /dev/null -w "%{http_code}" https://cocktail-cartography.fly.dev/index.html`
       Expect: `200`.
    9. Recipe loads: `curl -sS -o /dev/null -w "%{http_code}" "https://cocktail-cartography.fly.dev/recipe.html?id=negroni&family=stirred"`
       Expect: `200`.
    10. Admin palette editor still reachable: `curl -sS -o /dev/null -w "%{http_code}" https://cocktail-cartography.fly.dev/viz/ingredient-pie/recipe-page.html`
        Expect: `200`. (This is the D-01 / D-02 invariant — Fly admin workflow not regressed.)
    11. Palette API: `curl -sS -w "\n%{http_code}\n" https://cocktail-cartography.fly.dev/api/palette`
        Expect: HTTP `200`; body is valid JSON (may be `{}` if no overrides saved on this Fly machine).
    12. Asset load check in browser (manual): open https://cocktail-cartography.fly.dev/ in Chrome, open DevTools → Network, confirm `/assets/cocktails.js`, `/assets/palette.js`, `/assets/pie.js`, `/assets/favorites.js` all return 200. Open `/recipe.html?id=negroni&family=stirred`, same check.
    13. Functional smoke on Fly (per D-13): load `/`, tap a leaf tooltip's "See recipe →", favorite a drink on the recipe page, go back to `/`, confirm star ring renders on that leaf, open Favorites sheet and confirm the drink is listed.

    If ALL 13 checks pass, proceed. If any fail, STOP — investigate via `fly logs`, fix locally, redeploy. Do NOT advance to plan 04-05 (DreamHost) until Fly is green.
  </how-to-verify>
  <resume-signal>
    Reply `approved` with a one-line note summarizing Fly health (e.g. "Fly deployed, redirect + palette + asset smoke all green"). Reply with error output if any smoke check failed.
  </resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| internet ↔ Fly /api/palette | Pre-existing surface; unchanged by this plan. |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-04-04 | T | /api/palette PUT (world-writable on Fly) | accept | Pre-existing risk; not modified by Phase 4. Fly URL is semi-private (not linked publicly). No new attack surface this phase. |
</threat_model>

<verification>
- `fly status` shows healthy machine.
- `curl -sI https://cocktail-cartography.fly.dev/` returns 302 → /index.html.
- `curl` HEAD on /index.html, /recipe.html?id=negroni&family=stirred, /viz/ingredient-pie/recipe-page.html all return 200.
- `/api/palette` returns 200 + valid JSON.
- Browser smoke per D-13 functional checks pass.
</verification>

<success_criteria>
- SHIP-05: Fly staging deployed from current HEAD; smoke tests all PASS; admin palette editor preserved.
</success_criteria>

<output>
After completion, create `.planning/phases/04-cleanup-qa-deploy/04-04-SUMMARY.md` with the smoke-check results pasted inline.
</output>
