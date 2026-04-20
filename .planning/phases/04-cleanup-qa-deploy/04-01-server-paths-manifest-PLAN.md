---
phase: 04-cleanup-qa-deploy
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - server.js
  - public/recipe.html
autonomous: true
requirements: [SHIP-01, SHIP-02]
tags: [express, static-site, deploy, manifest]

must_haves:
  truths:
    - "GET / on the Express server redirects to /index.html (not /viz/ingredient-pie/recipe-page.html)"
    - "/api/palette GET and PUT routes are preserved unchanged for Fly staging admin workflow"
    - "public/recipe.html uses root-relative /assets/… imports (no ./assets/ or ../assets/)"
    - "public/manifest.json + favicon + apple-touch-icon + icon-{192,512}.png are present and linked from both index.html and recipe.html <head>"
  artifacts:
    - path: "server.js"
      provides: "Root redirect pointing to /index.html"
      contains: "res.redirect('/index.html')"
    - path: "public/recipe.html"
      provides: "Recipe view with root-relative asset imports"
      contains: "from '/assets/cocktails.js'"
    - path: "public/manifest.json"
      provides: "PWA manifest (verify-only)"
      contains: "#0a0a0a"
  key_links:
    - from: "server.js:39-41"
      to: "/index.html"
      via: "res.redirect()"
      pattern: "res\\.redirect\\('/index\\.html'\\)"
    - from: "public/recipe.html <script type=module>"
      to: "/assets/*.js"
      via: "ES import"
      pattern: "from '/assets/"
---

<objective>
Ship SHIP-01 (server redirect) and SHIP-02 (asset path + manifest validation). Single-line edit to `server.js` changes root redirect target. Audit + normalize `public/recipe.html` asset imports from `./assets/` to `/assets/` per D-03. Verify (do NOT re-create) that the manifest + favicon wiring claimed by D-04 is already on disk as documented in 04-PATTERNS.md §Scope Reality Check.

Purpose: Landing `/` on Fly staging shows the family view (not the admin palette editor). All views use the same root-relative asset convention so DreamHost + Fly serve identically. Manifest + icons validate for mobile home-screen install affordance (no PWA wiring beyond the tags).

Output: `server.js` with updated redirect; `public/recipe.html` with normalized import paths; no new files created (manifest + icons already exist per PATTERNS).
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md
@.planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md
@server.js
@public/recipe.html
@public/manifest.json
</context>

<tasks>

<task type="auto">
  <name>Task 1: Change server.js root redirect target to /index.html (SHIP-01, D-01, D-02)</name>
  <files>server.js</files>
  <read_first>
    - server.js (entire file — it is 46 lines)
    - .planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md (D-01, D-02)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §1 (server.js redirect change)
  </read_first>
  <action>
    In `server.js`, replace the string `'/viz/ingredient-pie/recipe-page.html'` on line 40 with `'/index.html'`.
    Result: line 40 becomes `  res.redirect('/index.html');`.
    Do NOT modify:
    - `/api/palette` GET handler (lines 12-20) — Fly admin workflow depends on it (D-01).
    - `/api/palette` PUT handler (lines 22-35) — same.
    - `express.static(path.join(__dirname))` mount on line 37 — it is what lets Fly continue to serve `/viz/ingredient-pie/recipe-page.html` (D-02).
    - The `app.listen` block (lines 43-45).
    No other edits to this file.
  </action>
  <verify>
    <automated>grep -c "res.redirect('/index.html')" server.js | grep -q '^1$' &amp;&amp; ! grep -q 'viz/ingredient-pie/recipe-page.html' server.js &amp;&amp; grep -qE "app\.get\('/api/palette'" server.js &amp;&amp; grep -qE "app\.put\('/api/palette'" server.js &amp;&amp; node -e "require('./server.js')" &amp; sleep 1 &amp;&amp; kill %1 2>/dev/null; true</automated>
  </verify>
  <acceptance_criteria>
    - `grep -c "res.redirect('/index.html')" server.js` returns `1`.
    - `grep -c "viz/ingredient-pie/recipe-page.html" server.js` returns `0`.
    - `grep -c "app.get('/api/palette'" server.js` returns `1`.
    - `grep -c "app.put('/api/palette'" server.js` returns `1`.
    - `grep -c "express.static(path.join(__dirname))" server.js` returns `1`.
    - `node -c server.js` exits with status 0 (syntax valid).
  </acceptance_criteria>
  <done>server.js root redirect points to /index.html; palette API + static mount untouched; file is syntactically valid.</done>
</task>

<task type="auto">
  <name>Task 2: Normalize asset import paths in public/recipe.html to root-relative /assets/ (SHIP-02, D-03)</name>
  <files>public/recipe.html</files>
  <read_first>
    - public/recipe.html (focus on `<script type="module">` import block — PATTERNS §3 notes it is near line 329)
    - .planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md (D-03)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §3 (asset path audit — shows exact target import block)
    - public/index.html lines 1-80 (to confirm the root-relative convention being matched)
  </read_first>
  <action>
    In `public/recipe.html`, rewrite every asset import that uses `./assets/` to use `/assets/` instead.
    Specifically, replace these four ES imports in the module script block (per PATTERNS §3):
      from `'./assets/cocktails.js'` → `'/assets/cocktails.js'`
      from `'./assets/palette.js'`   → `'/assets/palette.js'`
      from `'./assets/pie.js'`       → `'/assets/pie.js'`
      from `'./assets/favorites.js'` → `'/assets/favorites.js'`
    Also sweep for any other `./assets/`, `../assets/`, or `./data/` path in the file (any attribute: `src=`, `href=`, `import from`, CSS `url()`). For each occurrence, replace the leading `./` or `../` with `/`. Do NOT normalize paths inside `<!-- -->` comments unless they are documentation of the import (leave comments as-is).
    Do NOT touch:
    - Anything under `viz/ingredient-pie/` (Fly-only, D-03 exempts it).
    - Relative URLs that are explicitly fragment (`#anchor`) or query-only (`?id=`).
    - The `<link rel="manifest" href="/manifest.json">`, `<link rel="icon" …>`, `<link rel="apple-touch-icon" …>` tags — these are already root-relative per PATTERNS §Scope Reality Check (D-04). Confirm no edits needed there.
  </action>
  <verify>
    <automated>grep -c "from '/assets/cocktails.js'" public/recipe.html | grep -q '^1$' &amp;&amp; grep -c "from '/assets/palette.js'" public/recipe.html | grep -q '^1$' &amp;&amp; grep -c "from '/assets/pie.js'" public/recipe.html | grep -q '^1$' &amp;&amp; grep -c "from '/assets/favorites.js'" public/recipe.html | grep -q '^1$' &amp;&amp; [ "$(grep -cE "from '\\./assets/" public/recipe.html)" = "0" ] &amp;&amp; [ "$(grep -cE '(src|href)="\\./assets/' public/recipe.html)" = "0" ]</automated>
  </verify>
  <acceptance_criteria>
    - `grep -c "from '/assets/cocktails.js'" public/recipe.html` returns `1`.
    - `grep -c "from '/assets/palette.js'" public/recipe.html` returns `1`.
    - `grep -c "from '/assets/pie.js'" public/recipe.html` returns `1`.
    - `grep -c "from '/assets/favorites.js'" public/recipe.html` returns `1`.
    - `grep -cE "from '\./assets/" public/recipe.html` returns `0`.
    - `grep -cE '(src\|href)="\./assets/' public/recipe.html` returns `0`.
    - `grep -cE '(src\|href)="\.\./assets/' public/recipe.html` returns `0`.
  </acceptance_criteria>
  <done>All `./assets/` and `../assets/` refs in public/recipe.html are now `/assets/`; index.html already compliant; viz/ subtree untouched.</done>
</task>

<task type="auto">
  <name>Task 3: Verify manifest + favicon + icon wiring (SHIP-02, D-04) — verify only, no file creation</name>
  <files>public/manifest.json, public/favicon.png, public/icon-180.png, public/icon-192.png, public/icon-512.png, public/index.html, public/recipe.html</files>
  <read_first>
    - public/manifest.json (full file, it is small)
    - public/index.html lines 1-20 (head tags)
    - public/recipe.html lines 1-20 (head tags)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §Scope Reality Check (D-04 row — "Verify-only. No new files.")
  </read_first>
  <action>
    This is a VERIFY-ONLY task. Do NOT create new files. Do NOT edit existing manifest or icons.
    Verification steps:
    1. Confirm `public/manifest.json` exists and parses as valid JSON.
    2. Confirm `public/manifest.json` has a `theme_color` of `"#0a0a0a"` (per D-04).
    3. Confirm `public/manifest.json` declares icons including a 192x192 and a 512x512 PNG.
    4. Confirm the four icon files exist on disk: `public/favicon.png`, `public/icon-180.png`, `public/icon-192.png`, `public/icon-512.png`.
    5. Confirm `public/index.html` has `<link rel="manifest">`, `<link rel="icon">`, and `<link rel="apple-touch-icon">` in `<head>`.
    6. Confirm `public/recipe.html` has the same three `<link>` tags in `<head>`.
    If ANY of these conditions fails, STOP and raise the missing/mismatched item — do NOT fabricate or regenerate. Finding a gap here means PATTERNS.md was wrong and the planner needs to revisit.
  </action>
  <verify>
    <automated>node -e "const m=require('./public/manifest.json'); if(m.theme_color!=='#0a0a0a')process.exit(1); const sizes=m.icons.map(i=>i.sizes); if(!sizes.some(s=>s.includes('192')))process.exit(2); if(!sizes.some(s=>s.includes('512')))process.exit(3);" &amp;&amp; [ -f public/favicon.png ] &amp;&amp; [ -f public/icon-180.png ] &amp;&amp; [ -f public/icon-192.png ] &amp;&amp; [ -f public/icon-512.png ] &amp;&amp; grep -q 'rel="manifest"' public/index.html &amp;&amp; grep -q 'rel="icon"' public/index.html &amp;&amp; grep -q 'rel="apple-touch-icon"' public/index.html &amp;&amp; grep -q 'rel="manifest"' public/recipe.html &amp;&amp; grep -q 'rel="icon"' public/recipe.html &amp;&amp; grep -q 'rel="apple-touch-icon"' public/recipe.html</automated>
  </verify>
  <acceptance_criteria>
    - `public/manifest.json` parses as JSON with `theme_color == "#0a0a0a"`.
    - Manifest `icons[]` includes entries with sizes containing `192` and `512`.
    - All four icon PNGs exist: favicon.png, icon-180.png, icon-192.png, icon-512.png.
    - Both `public/index.html` AND `public/recipe.html` contain `rel="manifest"`, `rel="icon"`, `rel="apple-touch-icon"` link tags in `<head>`.
    - ZERO new files created by this task (check `git status --short public/manifest.json public/*.png` shows no additions from this task).
  </acceptance_criteria>
  <done>Manifest/favicon/icon wiring verified as pre-existing and correct; no files created; D-04 satisfied.</done>
</task>

</tasks>

<verification>
End-of-plan checks:
- `node -c server.js` passes.
- `grep -c "from '\./assets/" public/recipe.html` returns `0`.
- `node -e "require('./public/manifest.json')"` exits 0.
- `git diff --stat server.js public/recipe.html` shows exactly these two files modified (manifest and icon files should have zero diff).
</verification>

<success_criteria>
- SHIP-01: Root redirect goes to `/index.html`; `/api/palette` routes intact.
- SHIP-02: All recipe.html asset refs are root-relative; manifest.json + 4 icon files present and linked from both HTML pages.
</success_criteria>

<output>
After completion, create `.planning/phases/04-cleanup-qa-deploy/04-01-SUMMARY.md`.
</output>
