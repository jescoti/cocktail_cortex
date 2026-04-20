# Phase 4: Cleanup, QA & Deploy - Context

**Gathered:** 2026-04-20
**Status:** Ready for planning
**Mode:** --auto (recommended defaults selected for each gray area)

<domain>
## Phase Boundary

Final cleanup, accessibility pass, cross-device QA per Plan §10 test matrix, and deploy to Fly staging (admin palette editor) + DreamHost production (`cocktail-cartography.com`). The app code is built (Phases 1-3 complete); this phase ships it.

Scope anchor: SHIP-01..SHIP-07. No new features. No UI redesign. No new views.

</domain>

<decisions>
## Implementation Decisions

### Server Redirect (SHIP-01)
- **D-01:** Change `server.js` line 39-41 so `GET /` redirects to `/index.html` (currently redirects to `/viz/ingredient-pie/recipe-page.html`). Keep `/api/palette` GET + PUT intact — Fly staging continues to serve `viz/ingredient-pie/` as the admin palette editor.
- **D-02:** Preserve `express.static(__dirname)` mount — `/viz/ingredient-pie/recipe-page.html` remains reachable on Fly. No route changes beyond the root redirect.

### Asset Paths & Manifest (SHIP-02)
- **D-03:** Audit all asset refs in `public/index.html`, `public/recipe.html`, and `public/assets/*.js` for root-relative paths (`/assets/…`). No `./` or `../` in production HTML. Relative paths inside `viz/ingredient-pie/` stay as-is (Fly-only).
- **D-04:** Add/verify `favicon.ico` + `site.webmanifest` at `public/` root. Minimal manifest: name, short_name, theme_color (`#0a0a0a` matching body bg), icons (192 + 512 PNG). No PWA install prompt wiring — manifest validates, nothing more.

### Accessibility Audit (SHIP-03)
- **D-05:** Execute the Plan §9 color-contrast table exactly as specified: bump ml numeric to `#e6d670`, site-footer to `#6a6458`, and add per-slice luminance-based black/white slot-label picker in `pie.js` (or its consumer).
- **D-06:** Run one automated pass with Lighthouse (Chrome DevTools → Accessibility) on `index.html` and `recipe.html` — fix any blocker-severity findings only. Minor findings (heading order warnings on decorative SVG, etc.) → defer to `<deferred>`.
- **D-07:** Touch-target minimum: 44×44 CSS px for all tappable elements (leaf tooltip buttons, bottom nav, prev/next, favorite ★). Spot-check with DevTools, not exhaustive.

### QA Test Matrix (SHIP-04)
- **D-08:** Execute Plan §10 test matrix manually. Device coverage: iOS Safari + Android Chrome on real devices (user's own phones) for at least 375px and one larger size. Desktop widths (414, 768, 1280) via Chrome DevTools device emulation — sufficient for this milestone.
- **D-09:** Any §10 row that fails → fix-in-place before deploy. This is a blocker, not a deferred-issue queue. Known-broken rows block SHIP-06.
- **D-10:** Log pass/fail per row inline in `04-VERIFICATION.md` (created by the verifier in Phase 4 close-out), not a separate QA sheet.

### Deploy Sequence (SHIP-05, SHIP-06)
- **D-11:** Order: Fly staging first → smoke test `/` redirect + `viz/ingredient-pie/recipe-page.html` palette editor → then DreamHost production. Fly catches server.js/redirect regressions; DreamHost is pure static so Fly's smoke is sufficient.
- **D-12:** DreamHost deploy command: `./deploy.sh jessec1000 cocktail-cartography.com` per `docs/DEPLOYMENT-GUIDE.md`. Use the 2nd-arg form (see memory: `deployment_reference.md`).
- **D-13:** Post-deploy verification on live site: load `/`, tap a leaf tooltip's "See recipe →", favorite a drink, verify star ring on return, open Favorites sheet. This is the smoke test — not the full §10 matrix (already run pre-deploy).
- **D-14:** File permissions on DreamHost: JSON files (and any other data files under `public/`) set to `644`. Confirm `deploy.sh` already handles this, or add a post-rsync `chmod` step if not.

### `/map/` Retirement (SHIP-07)
- **D-15:** Do NOT delete `public/map/` files. Only remove any link/nav reference pointing at it from UI surfaces (index.html, recipe.html, bottom nav). URL remains reachable; no UI surface exposes it.
- **D-16:** Quick grep pass: `grep -rn "/map" public/*.html public/assets/*.js` — confirm zero UI refs before deploy.

### Claude's Discretion
- Exact manifest icon generation workflow (which source image, PNG export path) — Claude picks based on existing assets; no need for a new commissioned icon this milestone.
- Exact wording/format of `04-VERIFICATION.md` QA log rows — any consistent table format is fine.
- Whether to add a quick pre-deploy build-like step (minify? no — static site, no build). Current convention is no build; keep it.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase specification
- `.planning/REQUIREMENTS.md` — SHIP-01..07 full wording
- `.planning/ROADMAP.md` §Phase 4 — goal, deps, success criteria
- `.planning/PROJECT.md` — deadline (2026-04-25/26), deploy hosts, scope boundaries

### Authoritative design plan
- `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` §9 — color-contrast audit table (exact hex bumps)
- `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` §10 — full test matrix rows
- `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` §8 — palette persistence in prod (baked-into-palette.js workflow)

### Deploy tooling
- `docs/DEPLOYMENT-GUIDE.md` — DreamHost `./deploy.sh` usage, 2nd-arg gotcha, Fly deploy steps
- `.planning/memory/deployment_reference.md` (if referenced) — deploy-command quick reference

### Codebase maps (already generated)
- `.planning/codebase/ARCHITECTURE.md` — top-level structure
- `.planning/codebase/CONVENTIONS.md` — styling, path, inline-CSS conventions
- `.planning/codebase/STACK.md` — Express/Fly/DreamHost split
- `.planning/codebase/TESTING.md` — current test posture (manual/device)

### Server & deploy code
- `server.js` — the file SHIP-01 modifies
- `deploy.sh` — DreamHost rsync script (SHIP-06)
- `fly.toml` / Fly deploy config — for SHIP-05 (if present)

### Prior phase verification
- `.planning/phases/01-shared-asset-modules/01-VERIFICATION.md`
- `.planning/phases/02-recipe-view/02-VERIFICATION.md`
- `.planning/phases/03-family-view-enhancements/03-VERIFICATION.md`
  — confirm upstream phase deliverables are actually present before QA runs

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `server.js` — Express app with `/api/palette` GET+PUT, static mount, root redirect. Only the root redirect target changes.
- `deploy.sh` — existing DreamHost pipeline; re-use unchanged.
- `docs/DEPLOYMENT-GUIDE.md` — deploy runbook already written.
- `.planning/codebase/*.md` — codebase already mapped; researcher can skim, not re-map.

### Established Patterns
- CSS inlined per HTML page (no external stylesheet) — keep for a11y bumps; edit `<style>` blocks in `index.html` and `recipe.html` directly.
- Root-relative `/assets/…` paths already the convention in Phases 1-3.
- localStorage-only persistence in prod; `/api/palette` is a Fly-staging admin tool only.
- No build step. Deploy = rsync `public/` to DreamHost.

### Integration Points
- `server.js` line 39-41 (root redirect) — single-line change.
- `public/*.html` `<head>` — favicon + manifest `<link>` tags.
- `public/assets/pie.js` — per-slice label luminance picker (a11y fix).
- `public/assets/palette.js` — `#e6d670` ml numeric color update (if color is owned here) OR the relevant inline `<style>` block.

</code_context>

<specifics>
## Specific Ideas

- User prefers surface-risks-don't-cut-silently posture (from PROJECT.md) — any §10 row that is ambiguous should be flagged, not quietly passed.
- Deadline is hard: cocktail class 2026-04-25/26. Stretch goal is ship 2026-04-19 (today, 2026-04-20 — already past stretch). This phase is the last one before the class.
- Fly staging is only kept for the admin palette editor workflow (Jesse tuning palette on a tuning machine, export JSON, paste into `palette.js`, deploy to DreamHost). Don't regress that workflow.

</specifics>

<deferred>
## Deferred Ideas

- Automated device-matrix testing (BrowserStack, Playwright) — out of scope for this milestone; manual QA on real phones + DevTools emulation is sufficient.
- PWA install prompt / service worker / offline mode — manifest validates for favicon reasons only; no PWA this milestone.
- Automated accessibility test suite (axe-core in CI) — manual Lighthouse pass is the bar for this phase.
- Minor Lighthouse warnings on decorative SVG (heading order, aria-label on illustrative elements) — defer unless blocker-severity.
- Cross-device favorites sync — already explicitly out of scope per PROJECT.md.
- Clustering/map view redesign — `/map/` stays URL-reachable but UI-retired this milestone.

</deferred>

---

*Phase: 04-cleanup-qa-deploy*
*Context gathered: 2026-04-20 (auto mode — recommended defaults selected)*
