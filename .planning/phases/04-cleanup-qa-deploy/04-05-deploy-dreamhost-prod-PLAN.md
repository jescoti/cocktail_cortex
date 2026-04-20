---
phase: 04-cleanup-qa-deploy
plan: 05
type: execute
wave: 4
depends_on: [01, 02, 03, 04]
files_modified: []
autonomous: false
requirements: [SHIP-06, SHIP-07]
tags: [deploy, dreamhost, production, rsync]

must_haves:
  truths:
    - "cocktail-cartography.com serves the Phase 4 HEAD of public/ (index.html + recipe.html + assets)"
    - "https://cocktail-cartography.com/ loads the family view (sour tab active)"
    - "https://cocktail-cartography.com/recipe.html?id=negroni&family=stirred loads with all assets returning 200"
    - "JSON files under public/data/ on DreamHost have permissions 644 (D-14)"
    - "The live site D-13 functional smoke passes: leaf tooltip See recipe → favorite toggle → star ring on return → Favorites sheet"
    - "https://cocktail-cartography.com/map/ still returns 200 (URL reachable per SHIP-07 / D-15) even though no UI surface links to it"
  artifacts:
    - path: "deploy.sh"
      provides: "DreamHost rsync script (pre-existing, not modified)"
      contains: "rsync -avz --delete"
  key_links:
    - from: "local public/"
      to: "DreamHost ~/cocktail-cartography.com/"
      via: "rsync over SSH"
      pattern: "rsync .* public/ .*cocktail-cartography.com"
---

<objective>
Deploy `public/` to DreamHost at `cocktail-cartography.com` per D-11 / D-12 using `./deploy.sh jessec1000 cocktail-cartography.com`. Run the D-13 live-site functional smoke. Verify D-14 file permissions (644 on JSON data files). Confirm SHIP-07 final condition: `/map/` URL still reachable live but no UI link to it.

This is the last plan of Phase 4 and the last plan before the cocktail class deadline. It MUST run AFTER plan 04 (Fly staging) has passed smoke — DreamHost is pure static and would not catch a server.js regression, so Fly catches those first per D-11.

Output: Live prod site deployed; smoke results noted in SUMMARY; no repo files changed.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md
@.planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md
@docs/DEPLOYMENT-GUIDE.md
@deploy.sh
</context>

<tasks>

<task type="checkpoint:human-action" gate="blocking">
  <name>Task 1: Run `./deploy.sh jessec1000 cocktail-cartography.com`, verify JSON perms, and smoke the live site</name>
  <what-built>
    Phase 4 code edits merged. QA matrix (03) PASS. Fly staging (04) PASS. Ready for DreamHost prod deploy.
  </what-built>
  <how-to-verify>
    Preconditions:
    1. Confirm plans 03 and 04 are both approved: `ls .planning/phases/04-cleanup-qa-deploy/04-03-SUMMARY.md .planning/phases/04-cleanup-qa-deploy/04-04-SUMMARY.md` — both exist.
    2. Confirm SSH works: `ssh -q jessec1000@cocktail-cartography.com exit &amp;&amp; echo OK`.
       (If this fails, try the alternate host `iad1-shared-e1-34.dreamhost.com` from DEPLOYMENT-GUIDE.md — CONTEXT D-12 and the script usage in PATTERNS §5 disagree on which arg form is canonical; D-12 specifies `cocktail-cartography.com` — use that. If SSH to the domain name fails, fall back to the DreamHost hostname and note the deviation in SUMMARY.)
    3. Confirm working tree clean: `git status --short`.

    Deploy:
    4. From repo root: `./deploy.sh jessec1000 cocktail-cartography.com`
    5. The script will prompt `Do you want to continue with deployment? (y/n)` (per deploy.sh:40) — type `y` + Enter.
    6. Watch for `✓ Deployment successful!` message.

    Post-deploy perms check (D-14):
    7. `ssh jessec1000@cocktail-cartography.com "ls -la cocktail-cartography.com/data/*.json 2>/dev/null"`
       Expect every file mode column to start with `-rw-r--r--` (644). If any are different, run:
       `ssh jessec1000@cocktail-cartography.com "chmod 644 cocktail-cartography.com/data/*.json"`
       and re-verify.

    Live site smoke (D-13):
    8. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/` — expect 200.
    9. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/index.html` — expect 200.
    10. `curl -sS -o /dev/null -w "%{http_code}\n" "https://cocktail-cartography.com/recipe.html?id=negroni&family=stirred"` — expect 200.
    11. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/assets/cocktails.js` — expect 200.
    12. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/assets/palette.js` — expect 200.
    13. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/assets/pie.js` — expect 200.
    14. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/assets/favorites.js` — expect 200.
    15. `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/manifest.json` — expect 200.
    16. SHIP-07 URL-reachable check: `curl -sS -o /dev/null -w "%{http_code}\n" https://cocktail-cartography.com/map/` — expect 200 (URL still works even though no UI link points here).
    17. SHIP-07 UI-unlink check: `curl -sS https://cocktail-cartography.com/index.html | grep -cE 'href="/map'` — expect `0`.

    Functional smoke in a real browser (per D-13):
    18. Open https://cocktail-cartography.com/ on iOS Safari (real phone).
    19. Tap a leaf tooltip's "See recipe →" — expect navigation to `/recipe.html?id=…`.
    20. Tap ★ to favorite — expect star to fill.
    21. Tap the back control to return to the family view — expect the leaf now shows a star ring.
    22. Tap the ★ chip in bottom nav — expect the Favorites bottom sheet to open listing the drink.
    23. Tap the listed drink in the sheet — expect navigation back to its recipe.

    If ALL 23 checks pass, the milestone is shipped. If any fail, STOP, investigate (check DreamHost panel, DNS, permissions, browser console), fix, redeploy.
  </how-to-verify>
  <resume-signal>
    Reply `approved` with a one-line summary (e.g. "Prod live, all smoke green, /map URL-reachable, no UI link"). Reply with error output if any step fails — a fix/redeploy plan will be spawned.
  </resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| internet ↔ DreamHost static | Pure static site. No server code. No API. No new attack surface. |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-04-05 | I | Public JSON data files (/data/*.json) | accept | All data files already public on prior prod site; no PII, no secrets. Perms 644 confirmed per D-14. |
| T-04-06 | T | rsync --delete on prod | accept | Script deletes only files absent from local public/; no shared writable server state. User confirms via interactive y/n prompt. |
</threat_model>

<verification>
- `deploy.sh` exits 0.
- All 23 smoke checks return expected results.
- `ls -la` on DreamHost shows `-rw-r--r--` for `data/*.json`.
- Functional browser smoke (steps 18-23) confirms FAMILY-01/-02/-03/-04 work end-to-end on live site.
</verification>

<success_criteria>
- SHIP-06: DreamHost prod deployed; all curl + browser smoke PASS; JSON perms 644.
- SHIP-07: `/map/` URL returns 200; `index.html` has zero `href="/map"` anchors on live site.
</success_criteria>

<output>
After completion, create `.planning/phases/04-cleanup-qa-deploy/04-05-SUMMARY.md` with curl results and a one-line confirmation of the browser smoke.
</output>
