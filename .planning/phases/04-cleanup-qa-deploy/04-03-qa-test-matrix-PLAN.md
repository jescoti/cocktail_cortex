---
phase: 04-cleanup-qa-deploy
plan: 03
type: execute
wave: 2
depends_on: [01, 02]
files_modified:
  - .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md
autonomous: false
requirements: [SHIP-04]
tags: [qa, testing, manual, cross-device]

must_haves:
  truths:
    - "Every row of Plan §10 test matrix has a pass/fail disposition recorded"
    - "All §10 rows within Phase 4 scope are PASS before deploy plans (04, 05) may run"
    - "Real-device coverage includes iOS Safari AND Android Chrome at 375px (per D-08)"
    - "Desktop widths 414 / 768 / 1280 covered via Chrome DevTools device emulation"
    - "Any failing row is fixed in place (not deferred) or the phase is blocked per D-09"
  artifacts:
    - path: ".planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md"
      provides: "Per-row pass/fail table for Plan §10 test matrix"
      contains: "## Test Matrix Results"
  key_links:
    - from: "viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md §10"
      to: "04-QA-LOG.md rows"
      via: "1:1 row mapping"
      pattern: "Test Matrix Results"
---

<objective>
Execute the Plan §10 test matrix on real devices (iOS Safari + Android Chrome) and Chrome DevTools emulation (414 / 768 / 1280) per D-08. Log pass/fail per row into `.planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md`. Any failing in-scope row blocks deploy plans 04 + 05 per D-09.

Purpose: Catch regressions on real hardware before touching production. §10 rows scoped to deferred features (config page, archetype page) are marked OUT-OF-SCOPE rather than run.

Output: `04-QA-LOG.md` with every §10 row dispositioned; zero code changes in this plan.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/REQUIREMENTS.md
@.planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md
@.planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md
@viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create QA log scaffold with every §10 row pre-populated and OUT-OF-SCOPE rows marked</name>
  <files>.planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md</files>
  <read_first>
    - viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md lines 314-336 (§10 table, full row list)
    - .planning/REQUIREMENTS.md `## Deferred` and `## Out of Scope` sections (to identify which §10 rows are deferred — config page, archetype page, Export palette JSON)
    - .planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md (D-08, D-09, D-10)
  </read_first>
  <action>
    Create `.planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md` containing:
    - Frontmatter: `phase: 04-cleanup-qa-deploy`, `document_type: qa-log`, `created: <today ISO date>`, `status: in_progress`.
    - H1: `# Phase 4 QA Log — Plan §10 Test Matrix`.
    - A note stating source (`viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md §10`), D-09 blocking policy, D-08 device coverage.
    - `## Test Matrix Results` section with a markdown table. Columns: `#`, `Scenario`, `Scope` (in / OUT-OF-SCOPE), `375 iOS`, `375 Android`, `414 emu`, `768 emu`, `1280 emu`, `Notes`. Populate one row per §10 scenario (18 rows total, one per §10 table row).
    - Rows marked OUT-OF-SCOPE (with note explaining which REQUIREMENTS.md deferred item covers it):
      - Row "Tap VIEW RECIPES on family view → archetype page" — archetype page deferred; RECIPES button currently resumes last-viewed per FAMILY-03.
      - Row "On archetype page, tap 'next →'" — archetype page deferred.
      - Row "On recipe view (stirred), tap Sour tab → sour archetype" — archetype page deferred; Sour tab lands on first Sour drink per RECIPE-04.
      - Row "On archetype page — no ★, tap-bg inert" — archetype page deferred.
      - Row "`/config` direct → loads grid + palette editor" — `public/config.html` deferred; admin uses Fly staging `viz/ingredient-pie/recipe-page.html`.
      - Row "Export palette JSON → pasteable JSON" — part of deferred config; Fly admin workflow only.
    - All other §10 rows marked `in` scope with disposition cells set to `—` (not yet tested).
    - `## Disposition Legend` section explaining PASS / FAIL / n/a / — / OUT-OF-SCOPE.
    - `## Blocker Summary` section (empty placeholder — to be filled after testing).
    - `## Environment` section with placeholders for: local server command (`node server.js` on http://localhost:3000), iOS device model/version, Android device model/version, Chrome version.

    Do NOT run the tests in this task — only create the scaffold. Testing happens in Task 2.
  </action>
  <verify>
    <automated>test -f .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md &amp;&amp; grep -q "## Test Matrix Results" .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md &amp;&amp; grep -q "## Disposition Legend" .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md &amp;&amp; grep -q "OUT-OF-SCOPE" .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md &amp;&amp; grep -qE "375 iOS" .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md &amp;&amp; grep -qE "375 Android" .planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md</automated>
  </verify>
  <acceptance_criteria>
    - File `.planning/phases/04-cleanup-qa-deploy/04-QA-LOG.md` exists.
    - Contains heading `## Test Matrix Results`.
    - Contains heading `## Disposition Legend`.
    - Contains heading `## Blocker Summary`.
    - Contains heading `## Environment`.
    - Table has at least 18 data rows (one per §10 scenario).
    - Table columns include `375 iOS`, `375 Android`, `414 emu`, `768 emu`, `1280 emu`.
    - At least 6 rows contain `OUT-OF-SCOPE` (archetype + config + export palette).
    - Frontmatter contains `document_type: qa-log` and `status: in_progress`.
  </acceptance_criteria>
  <done>QA log scaffold committed; ready for user-driven device testing in Task 2.</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 2: Execute §10 test matrix on real devices + DevTools emulation; update 04-QA-LOG.md with per-row disposition</name>
  <what-built>
    Claude has applied Phase 4 cleanup edits (server redirect, asset path normalization, a11y color bumps, /map/ UI unlink) and created the QA log scaffold. Local server is ready to run.
  </what-built>
  <how-to-verify>
    Setup:
    1. Claude starts the local server: `node server.js` (listens on http://localhost:3000).
    2. For real-device testing, expose the local server to your LAN: either
       - start it with `PORT=3000 node server.js` and visit `http://&lt;your-laptop-IP&gt;:3000` from the phone on the same Wi-Fi, OR
       - use a tunneling tool if you already have one set up (ngrok, Cloudflare Tunnel, tailscale funnel — user's choice).
    3. For DevTools emulation, open Chrome on desktop, visit `http://localhost:3000/`, open DevTools → Device Toolbar.

    Execute every in-scope row of the §10 matrix (the non-OUT-OF-SCOPE rows in `04-QA-LOG.md`). For each row, try it on each applicable device/width column and record `PASS` or `FAIL` in the cell. Use `n/a` for cells where the column doesn't apply.

    Specifically confirm:
    - Row "Load `/` cold" → lands on family view with Sour tab active (this is the SHIP-01 redirect payoff).
    - Row "Tap leaf → tooltip pins, 'See recipe →' visible" → FAMILY-01.
    - Row "Tap 'See recipe →'" → navigates to `/recipe.html?id=&lt;id&gt;&family=&lt;fam&gt;`.
    - Row "On recipe view, tap ★" → star fills; on return to `/`, leaf shows star ring (FAMILY-02).
    - Row "Recipe prev/next" → cycles within family (RECIPE-03).
    - Row "Swipe left on recipe" → next drink (RECIPE-03 swipe).
    - Row "Tap illustration bg" → slot labels toggle with per-slice black/white contrast (RECIPE-05, D-05).
    - Row "Favorites sheet" → lists favorites, tap navigates, Clear all requires confirm (FAMILY-04).
    - Row "iOS Safari — no rubber-band bleed, touch targets ≥ 44px" → inspect on iPhone; spot-check tap targets with DevTools Accessibility panel on localhost (D-07).
    - Row "Android Chrome" — same.
    - Row "Desktop 1280px" — recipe view centers at portrait aspect; family view fills viewport.

    Additionally:
    - Also run a Lighthouse Accessibility pass (Chrome DevTools → Lighthouse → Accessibility only) on `/` and `/recipe.html`. Note any BLOCKER-severity findings in the Notes column of the relevant row, or in `## Blocker Summary` if not tied to a single row (D-06). Minor findings are noted but do NOT fail the row per D-06.

    After testing:
    - Fill in `## Environment` section with actual device model/version info.
    - If ANY in-scope row has a FAIL, populate `## Blocker Summary` with a numbered list of blockers and STOP. Do NOT proceed to plan 04-04 (Fly) or 04-05 (DreamHost). Report back to Claude so a fix-in-place plan can be spawned (D-09).
    - If all in-scope rows PASS (or rows that failed have been fixed and re-tested PASS), set the log frontmatter `status: passed` and reply `approved`.
  </how-to-verify>
  <resume-signal>
    Reply `approved` when every in-scope §10 row shows PASS across its applicable device columns AND `## Blocker Summary` is empty. Reply with the blocker list if any row FAILs — that pauses deploy and triggers a fix-plan.
  </resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| laptop ↔ LAN phone | Local dev server exposed to LAN during testing (localhost only otherwise) |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-04-03 | I | Dev server on LAN | accept | Testing only; server not publicly exposed; `/api/palette` writes to local `data/palette.json` (user's own machine) |
</threat_model>

<verification>
- `04-QA-LOG.md` exists and has every §10 row dispositioned.
- `## Blocker Summary` is empty (or has been addressed by spawned fix-plans).
- Frontmatter `status: passed` once user approves.
</verification>

<success_criteria>
- SHIP-04: Plan §10 test matrix executed; all in-scope rows PASS on iOS Safari + Android Chrome at 375px and Chrome DevTools at 414 / 768 / 1280; log committed.
</success_criteria>

<output>
After completion, create `.planning/phases/04-cleanup-qa-deploy/04-03-SUMMARY.md`.
</output>
