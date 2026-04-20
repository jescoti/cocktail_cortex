---
phase: 04-cleanup-qa-deploy
document_type: qa-log
created: 2026-04-20
status: in_progress
---

# Phase 4 QA Log — Plan §10 Test Matrix

**Source:** `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` §10 (lines 314-336).

**Blocking policy (D-09):** Any in-scope row that fails is a BLOCKER. Fix in place before proceeding to plan 04-04 (Fly) or 04-05 (DreamHost). Do not defer.

**Device coverage (D-08):** Real-device required at 375px for both iOS Safari and Android Chrome. Desktop widths 414 / 768 / 1280 covered via Chrome DevTools device emulation.

**Local server:** `node server.js` → http://localhost:3000. For real-device testing, expose to LAN via `PORT=3000 node server.js` then visit `http://<laptop-ip>:3000` from phone on same Wi-Fi, or use a tunnel (ngrok / Cloudflare / tailscale funnel).

## Test Matrix Results

| # | Scenario | Scope | 375 iOS | 375 Android | 414 emu | 768 emu | 1280 emu | Notes |
|---|----------|-------|---------|-------------|---------|---------|----------|-------|
| 1 | Load `/` cold → family view, Sour tab active | in | — | — | — | — | — | SHIP-01 redirect payoff |
| 2 | Switch to Stirred tab → tree switches | in | — | — | — | — | — | |
| 3 | Tap leaf (e.g. Negroni) → tooltip pins; "See recipe →" button visible | in | — | — | — | — | — | FAMILY-01 |
| 4 | Tap "See recipe →" → navigates to `recipe.html?id=negroni&family=stirred` | in | — | — | — | — | — | |
| 5 | On recipe view, tap ★ → star fills; family view (on return) shows star ring | in | — | — | — | — | — | FAMILY-02 |
| 6 | Recipe prev/next → cycles through family in depth-first tree order | in | — | — | — | — | — | RECIPE-03 |
| 7 | Swipe left on recipe → next drink | in | — | — | — | — | — | RECIPE-03 swipe |
| 8 | Tap illustration bg → slot labels toggle (per-slice black/white contrast) | in | — | — | — | — | — | RECIPE-05, D-05 |
| 9 | Favorites sheet → lists favorites; tap → recipe; "Clear all" confirms | in | — | — | — | — | — | FAMILY-04 |
| 10 | Tap **VIEW RECIPES** on family view → archetype page | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | Archetype page deferred (REQUIREMENTS.md Deferred). RECIPES button currently resumes last-viewed per FAMILY-03. |
| 11 | On archetype page, tap "next →" → first leaf of family | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | Archetype page deferred. |
| 12 | On recipe view (stirred drink), tap Sour tab → sour archetype page | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | Archetype page deferred; Sour tab lands on first Sour drink per RECIPE-04. |
| 13 | On archetype page — no ★ star; tap-bg inert (labels already on) | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | Archetype page deferred. |
| 14 | `/config` direct → loads grid + palette editor | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | `public/config.html` deferred; admin uses Fly staging `viz/ingredient-pie/recipe-page.html`. |
| 15 | Export palette JSON → pasteable JSON for `palette.js` defaults | OUT-OF-SCOPE | n/a | n/a | n/a | n/a | n/a | Part of deferred config; Fly admin workflow only. |
| 16 | iOS Safari → no rubber-band bleed, touch targets ≥ 44px | in | — | n/a | n/a | n/a | n/a | D-07; spot-check tap targets with DevTools Accessibility panel on localhost. |
| 17 | Android Chrome → same (no rubber-band bleed, touch targets ≥ 44px) | in | n/a | — | n/a | n/a | n/a | D-07. |
| 18 | Desktop 1280px → recipe view centers at portrait aspect; family view fills viewport | in | n/a | n/a | — | — | — | |

## Disposition Legend

- **PASS** — scenario works as expected in this column.
- **FAIL** — scenario does not work as expected; blocks phase per D-09 until fixed in place.
- **n/a** — column does not apply to this scenario (e.g. an iOS-specific row has `n/a` for Android / desktop widths).
- **—** — not yet tested (default scaffold state).
- **OUT-OF-SCOPE** — scenario targets a deferred feature (archetype page, `/config`, palette export); not executed this milestone.

## Blocker Summary

_(empty — populate with numbered list of FAIL rows during Task 2. If any entries appear here, STOP; do not proceed to plans 04-04 / 04-05 until blockers are resolved per D-09.)_

## Environment

- **Local server command:** `node server.js` (listens on http://localhost:3000)
- **LAN exposure (if used):** _(e.g. `http://192.168.x.x:3000` or tunnel URL)_
- **iOS device:** _(model / iOS version / Safari version)_
- **Android device:** _(model / Android version / Chrome version)_
- **Desktop Chrome version:** _(Chrome x.y.z, DevTools emulation)_
- **Lighthouse Accessibility run:** _(date + any blocker-severity findings per D-06)_

## Additional Checks (per Task 2 instructions)

- Lighthouse Accessibility pass on `/` and `/recipe.html` — record any BLOCKER-severity findings above in the Notes column of the relevant row or in `## Blocker Summary` if cross-cutting (D-06). Minor findings noted but do NOT fail a row.
