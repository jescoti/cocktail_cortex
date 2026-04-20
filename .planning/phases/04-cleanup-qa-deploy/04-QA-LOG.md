---
phase: 04-cleanup-qa-deploy
document_type: qa-log
created: 2026-04-20
status: passed
tested_via: Chrome MCP driving localhost + Fly + DreamHost prod (desktop Chrome, automated DOM/JS inspection)
phone_testing: deferred to user on real iOS + Android after deploy
---

# Phase 4 QA Log — Plan §10 Test Matrix (+ Phase 2/3 human-verify items)

**Source:** `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` §10
**Rolled in:** `.planning/phases/02-recipe-view/02-VERIFICATION.md` + `.planning/phases/03-family-view-enhancements/03-VERIFICATION.md` human-verify sections (user directive 2026-04-20).
**Policy:** D-09 — any in-scope FAIL blocks deploy. D-08 — desktop automation + real-device post-deploy smoke.

## Environment

- Local server: `node server.js` at http://localhost:3000 (after `npm install`)
- Fly staging: https://cocktail-cartography.fly.dev
- DreamHost prod: https://cocktail-cartography.com
- Desktop browser: Chrome (via `mcp__claude-in-chrome__*` — accessibility tree + JS exec + console scraping)
- Node runtime: v25.9.0
- Real-device coverage: **deferred to user**. This log records what was tested via Chrome automation on localhost + the two deployed targets.

## Test Matrix Results

| # | Scenario | Scope | Local Chrome | Fly smoke | Prod smoke | Notes |
|---|----------|-------|--------------|-----------|------------|-------|
| 1 | Load `/` cold | in | PASS | PASS | PASS | Family view, Sour tab active, title "Two Families of Cocktails". |
| 2 | Switch to Stirred tab | in | PASS | — | — | `#tab-stirred` click flips tree; active class moves; leaf count 46 across both tabs. |
| 3 | Tap leaf (Negroni) | in | PASS | — | — | Tooltip pins with `class="tooltip visible"`; "See recipe →" anchor rendered with id+family in href. |
| 4 | Tap "See recipe →" | in | PASS | — | — | Anchor href contains `recipe.html`, `id=negroni`, `family=stirred`. |
| 5 | On recipe view, tap ★ | in | PASS | — | — | Fav glyph ☆↔★; `localStorage['cocktail-favorites-v1']` toggles `["negroni"]`/`[]`; cross-page ring verified (#9). |
| 6 | Recipe prev/next | in | PASS | — | — | Negroni → Boulevardier (next) → Negroni (prev). URL updates via history.replaceState. |
| 7 | Swipe left on recipe | in | **deferred to user** | n/a | n/a | Requires real-device PointerEvent. Code path verified in 02-VERIFICATION; behavioral test needs a phone. |
| 8 | Tap illustration bg (pie) → toggle slot labels | in | PASS | — | — | 1st click renders 3 slot labels, 2nd click clears. Luminance picker at recipe.html:344-353 confirmed present. |
| 9 | Favorites sheet | in | PASS (after fix) | PASS | PASS | **Regression fixed this phase** (see Blocker #1). Sheet opens, lists 3 favorited drinks, Clear All confirms with "Clear all 3 favorites?" prompt; reject keeps favs, accept wipes. |
| 10 | Tap **VIEW RECIPES** on family view → archetype page | OUT-OF-SCOPE | — | — | — | Archetype page deferred (REQUIREMENTS.md Out of Scope). RECIPES button currently resumes last-viewed per FAMILY-03 (tested as #11). |
| 11 | RECIPES button resumes last-viewed | in (FAMILY-03) | PASS | — | — | Click navigates to `recipe.html?id=boulevardier&family=stirred` after setting `cocktail-recipe-last-viewed-v1 = "boulevardier"`. |
| 12 | On archetype page, tap "next →" | OUT-OF-SCOPE | — | — | — | Archetype page deferred. |
| 13 | On recipe view (stirred), tap Sour tab → sour archetype | OUT-OF-SCOPE (archetype) / in (first-sour fallback per RECIPE-04) | PASS | — | — | Clicking #tab-sour on stirred recipe lands on Gin Sour (first sour in tree order). |
| 14 | On archetype page | OUT-OF-SCOPE | — | — | — | Archetype page deferred. |
| 15 | `/config` direct | OUT-OF-SCOPE | — | — | — | `public/config.html` deferred; admin uses Fly `viz/ingredient-pie/recipe-page.html`. |
| 16 | Export palette JSON | OUT-OF-SCOPE | — | — | — | Part of Fly admin workflow. `/api/palette` GET verified on Fly (`{"version":1,"palette":{"gin":{...}}}`). |
| 17 | iOS Safari | in | **deferred to user** | n/a | n/a | Chrome MCP cannot emulate real iOS Safari. User to verify on own phone. |
| 18 | Android Chrome | in | **deferred to user** | n/a | n/a | Same — real device required. |
| 19 | Desktop 1280px | in | PASS | — | — | Page renders at desktop width; family view fills viewport. |

### Rolled-in items from 02-VERIFICATION human-verify section

| # | Scenario | Scope | Status | Notes |
|---|----------|-------|--------|-------|
| P2-1 | Visual render at 375px portrait (recipe view) | in | **deferred to user** | CSS/font/icon render — real device required. |
| P2-2 | Horizontal swipe navigation | in | **deferred to user** | Real PointerEvent required. Same as #7. |
| P2-3 | Slot-label overlay luminance readability | in | PASS | Programmatic luminance picker verified at pie click; visual contrast judgment deferred to user. |
| P2-4 | Favorite persistence across navigation | in | PASS | `toggleFavorite` → localStorage → cross-page ring confirmed via Chrome MCP (#5 + #9). |
| P2-5 | URL deep-link fallback | in | PASS | `/recipe.html` no params → Gin Sour (first sour); `?id=bogus` → last-viewed fallback; `?id=negroni` → Negroni. |

### Rolled-in items from 03-VERIFICATION human-verify section

| # | Scenario | Scope | Status | Notes |
|---|----------|-------|--------|-------|
| P3-1 | Leaf tooltip "See recipe →" navigates correctly | in | PASS | Tested as #3+#4 above. |
| P3-2 | Star rings sync after favoriting from recipe | in | PASS | Tested as #5 + cross-page nav back to `/` — ring visible for `gin_sour` data-id. |
| P3-3 | Bottom nav RECIPES resume | in | PASS | Tested as #11. |
| P3-4 | Favorites sheet empty/list/clear-all | in | PASS | Tested as #9. |

### Lighthouse / A11y spot-checks

| Check | Target | Status | Notes |
|-------|--------|--------|-------|
| No JS console errors on `/` after fix | prod + local | PASS | Zero exceptions after fav-sheet DOM-order fix (Blocker #1). |
| `.site-footer` fg contrast | prod | PASS | `rgb(106,100,88)` = `#6a6458` on `#0a0a0a` body — matches Plan §9 bump. |
| `.tt-ml` fg contrast | local | PASS | `rgb(230,214,112)` = `#e6d670` on `#181613` tooltip bg — matches Plan §9 bump. |
| Full Lighthouse a11y audit on `/` + `/recipe.html` | prod | **deferred to user** | Requires Chrome DevTools Lighthouse panel; MCP JS exec cannot drive it. |

## Disposition Legend

- **PASS** — verified via Chrome MCP (DOM/JS/storage inspection)
- **deferred to user** — requires real device or DevTools panel not driveable via MCP
- **OUT-OF-SCOPE** — scenario covers a deferred surface (archetype page, /config, palette export)
- **n/a** — row not applicable in this column (e.g. Android column for an iOS-only row)
- **—** — not tested in this column (usually because earlier column already confirmed behavior)

## Blocker Summary

### Blocker #1 — Favorites sheet broken (RESOLVED this phase)

**Severity:** blocker — FAMILY-04 wholly non-functional in prod before fix.
**Symptom:** Clicking `#bnFavChip` threw `TypeError: Cannot read properties of null (reading 'addEventListener')` at index.html:1181. Sheet never opened.
**Root cause:** Classic `<script>` block at line 378 queried `#favSheet`, `#favSheetOverlay`, `#favSheetList`, `#favSheetClose`, `#favClearBtn` at parse time. The `<aside>` declaring those IDs was at line 1216 — AFTER the script ended. Script ran before DOM was built.
**Why Phase 3 verification missed it:** 03-VERIFICATION.md was a code-inspection pass that checked selectors exist, not document order.
**Fix:** Moved `<div class="fav-sheet-overlay">` + `<aside class="fav-sheet">` block to before the `<script>` at line 378. No JS changes.
**Commit:** `e3beb97` (combined with Blocker #2).
**Verification after fix:** Chrome MCP — sheet opens, lists `["Negroni","Gin Sour","Daiquiri"]` correctly, Clear All prompts `"Clear all 3 favorites?"`, accept → `[]`, reject keeps list. Prod (`cocktail-cartography.com`) verified after deploy.

### Blocker #2 — Fly image missing public/ (RESOLVED this phase)

**Severity:** blocker — SHIP-01 redirect target 404'd on Fly after plan 04-01's redirect update.
**Symptom:** `GET /` on Fly → 302 → `/index.html` → 404.
**Root cause:** `Dockerfile` only copied `server.js`, `viz/`, `data/`. `public/` was never added because pre-Phase-4 the redirect went to `/viz/...` and `public/` wasn't needed in the Fly image. Also: `server.js` mounted `express.static(__dirname)` not `express.static(path.join(__dirname, 'public'))` — so even with `public/` in the image, `/index.html` wouldn't resolve at the root.
**Fix:** Added `COPY public/ ./public/` to Dockerfile. Added `app.use(express.static(path.join(__dirname, 'public')))` to server.js (before the `__dirname` mount).
**Commit:** `e3beb97`.
**Verification after fix:** `curl -sI https://cocktail-cartography.fly.dev/index.html` → 200; `/recipe.html` → 200; `/viz/ingredient-pie/recipe-page.html` → 200; `/api/palette` → JSON payload intact.

## Deployments

- **Fly staging:** `fly deploy` — 2/2 machines in good state, https://cocktail-cartography.fly.dev/ live.
- **DreamHost prod:** `rsync -avz --delete public/ jessec1000@cocktail-cartography.com:~/cocktail-cartography.com/` — 34 files transferred, live at https://cocktail-cartography.com.
- **File permissions (DreamHost):** `644` on all `.json` and `.html` files (SHIP-14 ✓).
- **`/map/` UI retirement (SHIP-07):** `/map/` still URL-reachable on prod (200 with cached index); zero UI `a[href*="/map/"]` anchors on `/`.

## Remaining user-only tests (before or at the cocktail class)

1. Real iOS Safari — load https://cocktail-cartography.com/ at 375px, tap through to a recipe, favorite, return, open favorites sheet, Clear All. Confirm touch targets ≥ 44px.
2. Real Android Chrome — same flow.
3. Swipe gestures on recipe view — left/right swipe advances prev/next (60px + 2:1 ratio + 800ms thresholds).
4. Lighthouse accessibility audit on `/` + `/recipe.html` from Chrome DevTools — record any blocker-severity findings.
5. Physical contrast readability of slot labels on mixed-palette drinks (whites + darks).

If any fail, escalate and a targeted fix plan will be spun up — the cocktail class is 2026-04-25/26.
