# Phase 4: Cleanup, QA & Deploy — Pattern Map

**Mapped:** 2026-04-20
**Files analyzed:** 6 modified + 2 verified-existing + 1 emitted at close
**Analogs found:** 6 / 6 (all in-repo; this is a cleanup phase, every touched file has a sibling already doing the pattern correctly)

---

## Scope Reality Check (performed before classification)

A grep/ls pass against the live tree surfaced several already-done items from CONTEXT.md. The planner should treat these as "verify, don't re-do":

| CONTEXT decision | Claimed work | Actual state on disk | Planner action |
|---|---|---|---|
| D-04 — "add/verify favicon + site.webmanifest" | Add missing manifest + favicon | `public/manifest.json` exists (theme_color `#0a0a0a`, icons 192+512). `public/favicon.png`, `icon-180.png`, `icon-192.png`, `icon-512.png` all present. Both `index.html` and `recipe.html` <head> already have `<link rel="manifest">`, `<link rel="apple-touch-icon">`, `<link rel="icon">` (lines 11-13 of each). | **Verify-only.** No new files. Note manifest filename is `manifest.json` not `site.webmanifest` — keep as-is; CONTEXT's "or site.webmanifest" was generic. |
| D-05 — "bump ml numeric to `#e6d670`" | Bump ml numeric color | `public/recipe.html:24` already declares `--ml-num: #e6d670` with an inline Plan-§9 comment. But `public/index.html:67` still uses `color: #d4c45a` on `.tt-ml` (tooltip ml numeric). **This is the only remaining bump.** | Single-line edit in `index.html:67`. recipe.html already done. |
| D-05 — "site-footer `#6a6458`" | Bump site-footer fg | `public/index.html:50` `.site-footer { color: #4a4640 }` — **still at old value, not bumped yet**. `.site-footer a` at :53 already uses `#6a6458` (the link color) — so the bump target is the base text, lifting `#4a4640` → `#6a6458` to match the link color. | Single-line edit in `index.html:50`. |
| D-05 — "per-slice luminance-based slot-label picker in pie.js" | Extract luminance picker into pie.js | `hexLuminance()` + `labelColorForHex()` already exist inline in `public/recipe.html:344-353` and are used at :379 (`el.style.color = labelColorForHex(hex)`). The functions are local to recipe.html's IIFE. | **Decision point for planner.** Two valid paths: (a) leave inline — already correct per-slice behavior, no bug to fix, a11y requirement already met; (b) extract into `pie.js` as exported helpers for consumer reuse. CONTEXT D-05 reads as "add" — but the behavior is already present. Recommend path (a): **verify current behavior on live devices, no extraction.** Flag (b) as optional polish. |
| D-15/D-16 — "remove any /map UI ref" | Remove UI links to /map/ | `grep -rn "/map" public/*.html public/assets/*.js` returns three hits: `public/index.html:368` (visible site-footer: `<a href="/map/">Cocktail Map</a> · <a href="/map/about.html">About</a>`) plus `public/privacy.html:68` and `public/terms.html:68` (both `<a href="/map/about.html">About</a>` in their own footer). Recipe.html is clean. | Remove the two anchor tags from `index.html:368` (primary UI surface). privacy/terms are auxiliary legal pages — planner should confirm intent. CONTEXT names `index.html, recipe.html, bottom nav` specifically. **Recommend: strip index.html:368 only, leave privacy/terms About link (it's a legitimate About page at /map/about.html that still exists).** |
| D-01 — "server.js root redirect → /index.html" | Change `/` redirect | `server.js:40` currently `res.redirect('/viz/ingredient-pie/recipe-page.html')`. | Confirmed — single-line change. |
| D-03 — "all asset paths root-relative (`/assets/…`)" | Audit asset paths | Spot-check: `public/recipe.html` imports `./assets/cocktails.js` (relative `./`) at line 329-ish. `index.html` uses `/assets/…` (root-relative). Both resolve correctly served from `public/` root on DreamHost, but convention per CONTEXT D-03 is **root-relative**. | Planner should include a path-audit step. `./assets/…` works statically but violates the convention. Low-risk normalization. |

---

## File Classification

| Action | File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|---|
| MODIFY | `server.js` (line 40) | server / route | request-response | self — same file, `/api/palette` GET/PUT blocks (:12-35) are the project's only other request handlers | exact |
| MODIFY | `public/index.html` (style `#4a4640` → `#6a6458`; `#d4c45a` → `#e6d670`; strip `/map/` anchors at :368) | view / static HTML | user-facing render | `public/recipe.html` — same project, already has the bumped `--ml-num: #e6d670` declared at :24 and uses CSS custom property pattern for themable colors | exact |
| MODIFY | `public/recipe.html` (verify only; may need `./assets/` → `/assets/`) | view / static HTML | user-facing render | `public/index.html` already uses `/assets/…` | exact |
| VERIFY | `public/manifest.json` | config / PWA manifest | static asset | self — already exists and validates. No analog needed. | already correct |
| VERIFY | `public/favicon.png`, `public/icon-{180,192,512}.png` | config / static asset | static asset | already present | already correct |
| VERIFY | `public/assets/pie.js` (luminance helper — already in recipe.html:344-353) | module / geometry + render | transform | self — `renderPie(drink)` at :121 already reads `COLOR` via `ING[w.ing].bucket`; the luminance helper could slot in alongside if extraction is chosen | exact |
| OPTIONAL | `public/assets/palette.js` | module / data | transform | N/A — CONTEXT D-05 "maybe ml numeric" but the ml numeric is a CSS color, not a palette bucket color. palette.js owns ingredient-bucket hexes (`#d4c789` vermouth_dry, etc.), not chrome/typography colors. **Not owned here.** | no change needed |
| EMIT (close) | `.planning/phases/04-cleanup-qa-deploy/04-VERIFICATION.md` | docs / verification | n/a | `.planning/phases/03-family-view-enhancements/03-VERIFICATION.md` | exact |

---

## Pattern Assignments

### 1. `server.js` redirect change (SHIP-01)

**Analog:** `server.js` itself (no sibling has a redirect; the file has its own consistent style).

**Current code to change** (`server.js:39-41`):

```js
app.get('/', (req, res) => {
  res.redirect('/viz/ingredient-pie/recipe-page.html');
});
```

**Target:**

```js
app.get('/', (req, res) => {
  res.redirect('/index.html');
});
```

**Why this is safe:**
- `express.static(path.join(__dirname))` at `server.js:37` is mounted *before* the `/` handler. On Fly, requests to `/index.html` are served by static middleware and the redirect target resolves directly.
- `/api/palette` GET/PUT at `server.js:12-35` is mounted *before* both static and redirect — unaffected. Fly admin workflow (`/viz/ingredient-pie/recipe-page.html`) stays reachable via `express.static`.
- No other routes in the file.

**Pattern to preserve** (error-handling style, for planner reference when inspecting other server changes — but none needed):

```js
// Express callback-based with early return (lines 14-16, 29-31)
if (err) {
  if (err.code === 'ENOENT') return res.json({});
  return res.status(500).json({ error: err.message });
}
```

---

### 2. `public/index.html` — a11y color bumps + `/map/` removal (SHIP-02, SHIP-03, SHIP-07)

**Analog:** `public/recipe.html` — sibling page, same project, already applied the `--ml-num: #e6d670` bump in Phase 2.

#### 2a. Bump `.site-footer` base text color (Plan §9 row "site-footer")

**Current** (`public/index.html:49-52`):

```css
.site-footer {
  text-align: center; padding: 8px 12px; color: #4a4640;
  font-family: 'JetBrains Mono', monospace; font-size: 0.56rem; letter-spacing: 0.1em; flex-shrink: 0;
}
```

**Change:** `color: #4a4640` → `color: #6a6458`. One value swap. The child `.site-footer a` at :53 is already at `#6a6458` and doesn't need changing.

#### 2b. Bump `.tt-ml` numeric color (Plan §9 row "ml numeric")

**Current** (`public/index.html:67`):

```css
.tooltip .tt-ml { font-family: 'JetBrains Mono', monospace; font-size: 0.82rem; color: #d4c45a; margin-left: auto; font-weight: 400; }
```

**Change:** `color: #d4c45a` → `color: #e6d670`. One value swap.

**Pattern to copy from recipe.html** — the canonical bumped value (`public/recipe.html:24`):

```css
:root {
  ...
  --ml-num: #e6d670; /* bumped from #d4c45a per Plan §9 yellow brightness bump */
  ...
}
```

index.html doesn't use CSS custom properties (inlined literal hexes throughout) — don't restructure, just swap the literal. Keep the existing inline-literal convention.

**Note on related file** (`public/index.html:393` — `const LEMON = '#d4c45a';`): this is a D3 node-fill color for the *cladogram tree*, not a text/numeric readout. Plan §9 scopes the bump to "ml numeric" and "site-footer" — **do not** bump LEMON. Same at :468 (`return '#d4c45a'` for fruit_liqueur base). These are data-viz fills with luminance constraints of their own (contrast against the dark bg is not the same concern as text legibility).

#### 2c. Strip `/map/` UI anchors

**Current** (`public/index.html:367-369`):

```html
<div class="site-footer">
  <a href="/map/">Cocktail Map</a> · <a href="/map/about.html">About</a>
</div>
```

**Change — preserve the div, drop the anchors** (or replace footer content per planner's judgment). Simplest satisfying D-15/D-16:

```html
<div class="site-footer">
  <!-- UI links retired this milestone per SHIP-07; /map/ remains reachable by URL -->
</div>
```

If the planner prefers an empty-but-structural footer, leave `<div class="site-footer"></div>`. CONTEXT allows Claude's discretion on exact wording.

**Do NOT touch** `public/privacy.html:68` or `public/terms.html:68` without explicit confirmation — these are legal pages, the "/map/about.html" link is an About page not a map-view link, and CONTEXT scopes the grep to UI surfaces (`index.html, recipe.html, bottom nav`). Flag in VERIFICATION if reviewer disagrees.

---

### 3. `public/recipe.html` — asset path audit (SHIP-02)

**Analog:** `public/index.html` (already uses `/assets/…` root-relative, the convention).

**Current import pattern in recipe.html** (grep confirms several `./assets/` uses, e.g. :329-331):

```js
import { RECIPES, familyOf, orderedIds } from './assets/cocktails.js';
import { COLOR, ING, externalIcon, garnishIcon } from './assets/palette.js';
import { renderPie, wedgesFor, bearingToPoint, PIE_R } from './assets/pie.js';
import { isFavorite, toggleFavorite, onChange }  from './assets/favorites.js';
```

**Target** (match index.html convention):

```js
import { RECIPES, familyOf, orderedIds } from '/assets/cocktails.js';
import { COLOR, ING, externalIcon, garnishIcon } from '/assets/palette.js';
import { renderPie, wedgesFor, bearingToPoint, PIE_R } from '/assets/pie.js';
import { isFavorite, toggleFavorite, onChange }  from '/assets/favorites.js';
```

**Functional equivalence:** `./assets/foo.js` from a document served at `/recipe.html` resolves to `/assets/foo.js`, so this is a *convention normalization*, not a bug fix. Planner may treat as optional; DreamHost serves both forms identically. CONTEXT D-03 is explicit though, so recommend doing it.

---

### 4. `public/assets/pie.js` — luminance helper (SHIP-03, optional extraction)

**Analog:** The helper already exists inline at `public/recipe.html:344-353`:

```js
function hexLuminance(hex) {
  if (!hex || hex[0] !== '#' || hex.length !== 7) return 128;
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return 0.2126*r + 0.7152*g + 0.0722*b;
}
function labelColorForHex(hex) {
  return hexLuminance(hex) < 140 ? '#ffffff' : '#111111';
}
```

And is used correctly at `recipe.html:379`:

```js
el.style.color = labelColorForHex(hex);
```

**Pattern already satisfied.** The slot-label at `recipe.html:376-382` picks black/white per-slice from `COLOR[bucket]` at the label's wedge. RECIPE-05 verifier (02-VERIFICATION.md) marks this chain as VERIFIED.

**Recommendation to planner:** Do not extract in Phase 4 unless a second consumer appears (the Fly admin tool `viz/ingredient-pie/recipe-page.html` could use it, but that's outside SHIP scope). Verify live, move on.

**If extraction is chosen** (low-risk), append to the end of `public/assets/pie.js` after `renderPie`:

```js
// ====================================================================
//   LUMINANCE HELPERS (slot-label contrast picker)
// ====================================================================
export function hexLuminance(hex) {
  if (!hex || hex[0] !== '#' || hex.length !== 7) return 128;
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return 0.2126*r + 0.7152*g + 0.0722*b;
}
export function labelColorForHex(hex) {
  return hexLuminance(hex) < 140 ? '#ffffff' : '#111111';
}
```

Then change recipe.html to import these and delete the local copies. Strictly a refactor; no behavior change.

---

### 5. Deploy sequence (SHIP-05, SHIP-06)

**Analog:** `docs/DEPLOYMENT-GUIDE.md` (already written), `deploy.sh` at repo root (already written).

**Production deploy command** (per CONTEXT D-12 and `deploy.sh` usage signature):

```bash
./deploy.sh jessec1000 cocktail-cartography.com
```

**Key behaviors in `deploy.sh` the planner should know** (from reading the script):

- Requires 2 args: `$1` username, `$2` hostname. Remote dir is computed as `~/${HOSTNAME}/` (line 24 of deploy.sh).
- Interactive `read -p` confirmation prompt at line 40 — **script is not fully non-interactive**; plan for a tty or a piped `y`.
- `rsync -avz --delete --exclude '.DS_Store' --exclude 'Thumbs.db' public/ USER@HOST:REMOTE_DIR` — preserves perms via `-a`, deletes removed files, excludes macOS cruft.
- No explicit `chmod 644` post-step. CONTEXT D-14 asks to confirm 644 perms — `rsync -a` preserves the local perms on `public/data/*.json` which are `-rw-r--r--` (644) locally per `ls -la` check, so perms should be correct without a post-step. Verify on DreamHost: `ssh jessec1000@cocktail-cartography.com "ls -la cocktail-cartography.com/data/*.json"`.

**Fly staging deploy** (per `docs/DEPLOYMENT-GUIDE.md`):

```bash
fly deploy
```

`fly.toml` at repo root; `Dockerfile` builds `COPY viz/`, `COPY server.js`, etc. — so the Fly container continues to serve `viz/ingredient-pie/recipe-page.html` and the `/api/palette` routes after the server.js redirect edit. Smoke test per D-13.

---

### 6. `04-VERIFICATION.md` (emitted at phase close, not in plan tasks)

**Analog:** `.planning/phases/03-family-view-enhancements/03-VERIFICATION.md`

**Header pattern to copy** (`03-VERIFICATION.md:1-12`):

```markdown
---
phase: 04-cleanup-qa-deploy
verified: 2026-04-20T00:00:00Z
status: human_needed | verified | blocked
score: N/N must-haves verified
---

# Phase 4: Cleanup, QA & Deploy — Verification Report

**Phase Goal:** [from ROADMAP §Phase 4]
**Verified:** 2026-04-20
**Status:** [per §10 test matrix outcome]
```

**Table patterns to copy** (03-VERIFICATION.md:14-22 for success-criteria, :41-48 for data-flow, :50-57 for requirements coverage). Inline the §10 row pass/fails as a QA table per CONTEXT D-10.

This file is NOT a Phase 4 plan task — it's produced by the verifier when `/gsd-verify-phase` runs. Planner should reference its shape but not create a plan that writes it.

---

## Shared Patterns

### CSS inline per page

**Source:** `public/index.html` and `public/recipe.html` both have `<style>` blocks in `<head>` (observed at index.html:15-220ish, recipe.html:15-300ish). No external stylesheets.

**Apply to:** All Phase 4 color bumps edit inline `<style>` blocks directly. Do not introduce a shared CSS file.

### Root-relative asset paths

**Source:** `public/index.html` throughout uses `/assets/`, `/favicon.png`, `/manifest.json`, `/icon-*.png`.

**Apply to:** Any `./path` found during SHIP-02 audit normalizes to `/path`.

### Literal hex in CSS (no custom properties in index.html)

**Source:** `public/index.html` — all colors are inline literals (`#4a4640`, `#6a6458`, `#d4c45a`, etc.). CSS custom properties (`--ml-num`) are only used in recipe.html.

**Apply to:** index.html color bumps — swap the literal, don't restructure. Consistency with its own current style is more important than matching recipe.html's `--var` style.

### D3 node-fill colors are NOT user-facing typography

**Source:** `public/index.html:393` (`const LEMON = '#d4c45a'`), `:468` (`return '#d4c45a'`).

**Apply to:** Do NOT bump these. Plan §9 audit is about text/UI-chrome contrast; tree-node fill colors have their own design logic (matching `palette.js` bucket palette) and should track `palette.js` if anything, not the ml-numeric text color.

---

## No Analog Found

None. Every file touched in Phase 4 has a direct same-repo analog or is self-referential (server.js, manifest.json). This is a cleanup phase with no new architectural ground.

---

## Metadata

**Analog search scope:** `public/`, `public/assets/`, repo root (server.js, deploy.sh, docs/).
**Files scanned:** ~20 (public HTML x 5, public/assets/*.js x 4, server.js, deploy.sh, DEPLOYMENT-GUIDE.md, manifest.json, phase-3 VERIFICATION).
**Grep passes:**
- `/map|site-footer|#d4c45a|#4a4640|#e6d670|#6a6458` → surfaced the 3 UI-scoped hits + 2 legal-page hits for `/map/`.
- `favicon|manifest|apple-touch` → confirmed head-tag wiring already present on both UI pages.
- `slot-label|luminance|labelColorForHex` → confirmed luminance picker already live at recipe.html:344-353.
**Pattern extraction date:** 2026-04-20.
