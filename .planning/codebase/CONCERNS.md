# Codebase Concerns

**Analysis Date:** 2026-04-20

## Critical Issues

### 1. Untracked New Files (Deployment Risk)

**Issue:** Server and deployment configuration added but not committed to git
- `server.js` — Express server with palette API
- `package.json` and `package-lock.json` — Node dependencies
- `Dockerfile` — Docker image configuration
- `fly.toml` — Fly.io deployment config
- `viz/ingredient-pie/` — New recipe card visualization

**Files:** `server.js`, `package.json`, `package-lock.json`, `Dockerfile`, `fly.toml`, `viz/ingredient-pie/`

**Impact:** 
- Code is out of sync with git history; no rollback path if deployment breaks
- Any new team member cloning the repo will have incomplete setup
- CI/CD pipelines cannot reference these files (they don't exist in HEAD)
- Changes to `public/index.html` are staged but these core files are untracked

**Fix approach:** Stage and commit all new files together with the recent `index.html` changes. Ensure `.gitignore` is updated if `temp_palette.json` should be excluded.

---

### 2. Server-Side Filesystem Coupling (Hard to Extend)

**Issue:** Express server directly manages palette JSON on filesystem with hardcoded path logic
- Lines 8, 13, 28, 30 in `server.js` all reference `PALETTE_PATH`
- Default falls back to `path.join(__dirname, 'data', 'palette.json')` if `PALETTE_PATH` env var is missing
- Palette API (`/api/palette` GET/PUT) has no persistence layer abstraction

**Files:** `server.js` (entire file), `fly.toml` (line 8: sets PALETTE_PATH=/data/palette.json)

**Impact:**
- Switching storage backends (database, S3, etc.) requires refactoring the entire API
- The `mkdir` call on line 28 silently creates directories — if permissions are wrong, silent failures occur with no obvious error
- Path handling is brittle; Windows vs. Unix path separators are not handled
- No data validation before writing to disk; invalid JSON could corrupt `palette.json`

**Fix approach:** Extract palette operations into a storage service layer (e.g., `services/paletteStorage.js`) with a clean interface. Implement a base class with file and database implementations.

---

### 3. Massive Single-File HTML Pages (>1.5KB SLOC)

**Issue:** Critical visualizations are single self-contained HTML files with no separation of concerns
- `public/index.html`: 967 lines — SVG rendering, interactive state, styling, and logic all inline
- `viz/ingredient-pie/recipe-page.html`: 1,436 lines — palette picker, recipe rendering, filtering
- `viz/cocktail-cladogram/index-adjustable.html`: 1,177 lines — interactive controls, SVG layout

**Files:** `public/index.html`, `viz/ingredient-pie/recipe-page.html`, `viz/cocktail-cladogram/index-adjustable.html`

**Impact:**
- No reusable components; any change to a color scheme or layout pattern requires editing multiple files
- Browser dev tools struggle with 1000+ line `<script>` blocks; debuggability is poor
- CSS is embedded; no ability to reuse or audit styling consistency across pages
- Any bug in the rendering logic (e.g., SVG namespace handling on line 26 of `public/index.html`) is hard to isolate and test
- Changes to one visualization can accidentally break another if they share inline functions

**Fix approach:** Refactor into modular HTML with imported JS modules and external stylesheets. Create shared component library (e.g., `src/components/cladogram.js`, `src/components/recipePie.js`).

---

### 4. Data Path Dependencies (Fragile Assets)

**Issue:** Multiple hardcoded relative paths to data files with no central asset registry
- `public/map/index.html`: Loads via `d3.json("../data/embeddings.json")` and `../data/taxonomy.json`
- `public/index.html`: Depends on data files but does not explicitly load them (SVG is pre-baked)
- `server.js`: Serves entire root directory as static via `express.static(path.join(__dirname))`

**Files:** `public/map/index.html`, `public/index.html`, `server.js` (line 37)

**Impact:**
- Moving or renaming `public/data/embeddings.json` breaks the map without compiler feedback
- The map page will silently fail to load data; the visualization will render empty with no error shown to the user
- Relative paths are fragile; hosting on a subdirectory path (e.g., `example.com/viz/`) breaks all paths
- No build step to validate that data files exist or are in the expected format

**Fix approach:** Create a centralized asset manifest (`src/assets.json`) or environment-based config. Use a bundler (Vite, Webpack) to resolve paths at build time and catch broken links.

---

### 5. Missing Error Handling in Client Code

**Issue:** HTML pages load external data without fallbacks or user feedback
- `public/map/index.html`: Calls `d3.json()` with no `.catch()` handler
- `viz/ingredient-pie/recipe-page.html`: Palette fetch (line 260) catches but silently ignores errors (`catch (_) {}`)
- SVG rendering in `public/index.html` assumes data is always valid; no validation of node structure

**Files:** `public/map/index.html`, `viz/ingredient-pie/recipe-page.html`, `public/index.html`

**Impact:**
- If embeddings.json fails to load, the map page shows a blank screen with no explanation
- Palette load failure silently falls back to empty object; user doesn't know the palette didn't persist
- Malformed recipe data (missing required fields) crashes the render loop without reporting which drink is malformed
- Mobile users see nothing if the fetch times out; no retry or helpful messaging

**Fix approach:** Implement try-catch blocks with user-facing error messages. Add data shape validation on load. Implement exponential backoff retry for network failures.

---

## High-Severity Issues

### 6. Backup Files Committed to Production Artifact Directories

**Issue:** Multiple backup files are sitting in production-served directories
- `public/data/embeddings_backup.json` (305 KB) — served as static asset
- `public/data/recipes_backup.json` (52 KB) — served as static asset  
- `data/embeddings_backup.json` and `data/recipes_backup.json` (duplicate copies in source data/)

**Files:** `public/data/embeddings_backup.json`, `public/data/recipes_backup.json`, `data/embeddings_backup.json`, `data/recipes_backup.json`

**Impact:**
- Backup files are world-readable via HTTP; they're served by the Express static handler
- Doubles payload size of `public/data/` directory (extra 357 KB) — adds unnecessary latency to deployment
- If backups contain sensitive metadata (they don't appear to, but the pattern enables future leaks), they're exposed
- Unclear which version is canonical; developers may load the wrong file

**Fix approach:** Move backups to `archive/data-backups/` or `.backups/` (add to `.gitignore`). Update Dockerfile and rsync/FTP deployment scripts to exclude these directories. Keep only the active files in `public/data/`.

---

### 7. Unvalidated JSON API Input

**Issue:** `/api/palette` PUT endpoint accepts any JSON with no schema validation
- Line 22–35 in `server.js` checks `typeof body !== 'object'` but nothing else
- No limits on object size (only `limit: '64kb'` on line 10, but no error if exceeded)
- No check that required fields exist (e.g., palette structure, color values)
- Corrupted or malicious JSON can be written directly to `palette.json`

**Files:** `server.js` (lines 22–35)

**Impact:**
- A typo in the client (e.g., `{pallete: {...}}` instead of `palette`) silently writes invalid data
- Subsequent requests to `/api/palette` return malformed JSON; client crashes
- No audit trail of what was written or when
- Size limit may silently fail with a cryptic Express error if someone tries to save a very large palette

**Fix approach:** Validate request body against a Joi/Zod schema. Return detailed error messages. Add timestamp and client ID to writes for audit trail. Implement atomic writes (write to temp file, then rename).

---

### 8. CSS External Font Dependency (Performance/Reliability)

**Issue:** Critical fonts loaded from Google Fonts CDN without fallback
- Line 16 in `public/index.html` and duplicated in archive files
- `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display...')` blocks rendering

**Files:** `public/index.html`, `viz/ingredient-pie/recipe-page.html`, `viz/cocktail-cladogram/index-adjustable.html` (and archive copies)

**Impact:**
- If Google Fonts CDN is slow or unreachable, entire page render blocks
- No fallback font-stack if fetch fails
- Lighthouse reports cumulative layout shift due to font load delay
- In low-bandwidth environments (mobile, developing countries), font load can add 1–2 seconds to time-to-paint

**Fix approach:** Use `font-display: swap` in the import (already available in Google Fonts API). Preload the stylesheet in `<head>` with `<link rel="preload">`. Self-host critical fonts locally (`.woff2` format).

---

### 9. Archive Directory Included in Production (50 MB Dead Weight)

**Issue:** `archive/` directory (50 MB) exists in the git repo alongside production code
- Contains legacy analysis scripts, old HTML prototypes, and exploration outputs
- Dockerfile (line 11) copies `viz/` only, but archive is still cloned in development
- DreamHost rsync deployment (line 45 of DEPLOYMENT-GUIDE.md) will sync the entire public/ but archive/ is in root, so it's separate

**Files:** `archive/` (entire directory)

**Impact:**
- Cloning the repo takes longer; 50 MB of unnecessary history
- Archive folder name is generic; no clear signal that it's safe to delete
- If someone accidentally commits new code to `archive/`, it's harder to notice
- Cognitive load: developers see many similar-named old files and get confused about which is current (e.g., multiple `index.html` versions, `about_old.html`, `analysis_old.html`)

**Fix approach:** 
1. Move to a separate historical repo or branch (e.g., `git checkout --orphan history-2026-q1 && git add archive/ && git commit && git push origin history-2026-q1`)
2. Delete from main branch: `git rm -r archive/`
3. Create `.archiveignore` pattern in `.gitignore` to catch future archive/ creep
4. Document in README that historical work is in the `history-*` branches

---

### 10. Incomplete Environment Configuration for Multi-Environment Deployment

**Issue:** Environment variables are not consistently used or documented
- `fly.toml` sets `PALETTE_PATH=/data/palette.json` but DreamHost deployment doesn't reference env vars at all
- `server.js` checks `process.env.PORT` and `process.env.PALETTE_PATH` but no `.env.example` file
- Fly.io and DreamHost have different deployment models; NODE_ENV is only set in Fly.io

**Files:** `server.js`, `fly.toml`, `docs/DEPLOYMENT-GUIDE.md`

**Impact:**
- New team members won't know which env vars to set when running locally
- DreamHost deployment is pure static HTML; server.js is never used (but not documented)
- If someone tries to scale to multiple environments, they have no reference config
- Secrets (if any) have no clear home; hard to audit what should be injected

**Fix approach:** Create `.env.example`:
```
PORT=3000
PALETTE_PATH=./data/palette.json
NODE_ENV=development
```
Document in README which env vars are required for each deployment target (DreamHost vs. Fly.io vs. local dev).

---

### 11. Monolithic Data Files Without Schema

**Issue:** JSON data files (`embeddings.json`, `recipes.json`, `taxonomy.json`) have no documented structure or validation
- `public/data/embeddings.json` (1.9 MB) — shape unknown without inspecting the file
- `public/data/recipes.json` (56 KB) — no TypeScript types or JSON Schema
- README (lines 82–93) describes structure in prose but not as machine-readable schema
- Python scripts that generate these files have no enforcement that output matches expected shape

**Files:** `public/data/embeddings.json`, `public/data/recipes.json`, `public/data/taxonomy.json`

**Impact:**
- If a script accidentally removes a field from recipes, the visualization crashes silently
- Adding new fields requires updating multiple visualizations with no coordination
- Difficult to know if the data is complete or if embeddings for some cocktails are missing
- No way to version data or detect breaking changes

**Fix approach:** Define JSON Schema files in `schemas/` (e.g., `schemas/embeddings.schema.json`, `schemas/recipes.schema.json`). Add schema validation to all Python scripts that generate data. Use TypeScript interfaces in the viz code to match the schema.

---

## Medium-Severity Issues

### 12. Deploy Script Has Hardcoded Credentials

**Issue:** `deploy.sh` (lines 28–48) references hardcoded username and hostname
- Line 28: `REMOTE_DIR="~/${HOSTNAME}/"`
- Script expects files at `~/cocktail-cartography.com/` on DreamHost
- If deployment hostname or username changes, script must be updated

**Files:** `deploy.sh` (lines 28–48)

**Impact:**
- Multiple people with different SSH key setups can't easily use the same script
- The DreamHost documentation in DEPLOYMENT-GUIDE.md lists the username (`jessec1000`) and hostname (`iad1-shared-e1-34.dreamhost.com`), but the deploy script doesn't use it — they're hardcoded in different places
- If DreamHost account is transferred or VPS is migrated, script breaks silently

**Fix approach:** Move credentials to `.env` (already recommended above). Source them in deploy script: `source .env && rsync -avz --delete public/ ${DREAMHOST_USER}@${DREAMHOST_HOST}:~/${DREAMHOST_DOMAIN}/`

---

### 13. Lack of Tests or Validation

**Issue:** No test framework or validation pipeline
- No test files (*.test.js, *.spec.js) in the repo
- No CI/CD pipeline defined (no `.github/workflows/`, no `.gitlab-ci.yml`)
- No coverage thresholds or linting config (no `.eslintrc`, `.prettierrc`)
- Browser compatibility untested; vendor prefix support unclear (e.g., `-webkit-appearance` on line 120 of recipe-page.html)

**Files:** Entire codebase; missing test files

**Impact:**
- Refactoring the large HTML files is risky; easy to break SVG rendering or event listeners
- No automated check that data files are valid before deployment
- Browser bugs (especially Safari, Firefox) discovered only when users report them
- No automated formatting; developers may introduce inconsistent spacing, quote style, etc.

**Fix approach:** Add Jest or Vitest for unit tests. Create GitHub Actions workflow to validate data files and run tests on push. Add ESLint and Prettier with a `.prettierrc` config.

---

### 14. Role-Slot Vectorization Known to Be Brittle

**Issue:** The ROLE-SLOT strategy (README lines 217–242) is documented as fragile
- Quote: "Correcting this collapsed the distance to 0.87... illustrates the brittleness of this method"
- The Negroni/Americano example shows that moving a single ingredient from `base` to `modifier` role causes significant distance changes

**Files:** `README.md` (lines 217–242), `scripts/` (likely build_embeddings.py, build_embeddings_tau.py)

**Impact:**
- If someone updates a recipe's role assignments (e.g., Americano's campari), embeddings must be regenerated and all visualizations will change
- No clear process for deciding which role an ingredient should have; decisions are manual and subjective
- Changes to role assignments are invisible in git diffs (the change is in Python code, not data)
- Users could see their favorite cocktails' neighborhoods change without warning if recipes are updated

**Fix approach:** 
1. Freeze ROLE-SLOT roles in a static configuration file (`data/cocktail-roles.json`) with a version number
2. Document the decision for each role assignment as comments in that file
3. Add a hash of the role config to `embeddings.json` so the viz can detect mismatches
4. Make role changes explicit and tracked separately from recipe changes

---

### 15. Perceptual Strategy's `max_vec` is Ad-Hoc (Not Principled)

**Issue:** The PERCEPTUAL strategy (README lines 282–337) uses a 40/60 split between max intensity and volume, but this is manually chosen and not validated
- Quote: "The 40/60 split `(PUNCH_WEIGHT = 0.4)` was chosen manually, not tuned against human perception data"
- The strategy acknowledges it's modeling aromatic intensity but only approximates via max-pooling

**Files:** `README.md` (lines 282–337), `scripts/build_embeddings.py` (likely uses PUNCH_WEIGHT constant)

**Impact:**
- If aromatic intensity matters for cocktail similarity, the current 40/60 model is almost certainly wrong
- User preferences may not match the PERCEPTUAL layout if the tuning is off
- No way to improve the model without user feedback (which isn't collected)
- Future changes to PUNCH_WEIGHT have no validation; will change embeddings silently

**Fix approach:** 
1. Implement A/B testing: show two recipes to users and ask which pair feels more similar
2. Collect feedback and fit the alpha parameter empirically
3. Store the fitted parameter in `embeddings.json` metadata so it's reproducible
4. Lock the parameter with a hash so changes are visible in git

---

### 16. No Responsive Design for Mobile

**Issue:** Large visualizations are optimized for desktop; mobile experience is unclear
- SVG cladogram and pie charts are generated with fixed dimensions
- `public/index.html` has minimal media queries (line 56–58); mostly desktop-first
- Touch interactions (pinch-zoom, swipe) are not explicitly handled
- `touch-action: manipulation` on line 22 disables some mobile behaviors but doesn't implement alternatives

**Files:** `public/index.html`, `viz/ingredient-pie/recipe-page.html`, `viz/cocktail-cladogram/index-adjustable.html`

**Impact:**
- Mobile users see a desktop layout squeezed into a small screen; tooltips may be off-screen
- The recipe pie chart (1436 lines) has no mobile-specific layout; unclear how it renders on phones
- Touch events for the cladogram (if any) are not documented
- Analytics show no signal of mobile traffic or abandonment; no data to prioritize fixes

**Fix approach:** Test on actual devices (iPhone 12, Pixel 6, iPad). Implement breakpoint-based layouts for `< 600px`, `600–900px`, `> 900px`. Use `<picture>` or SVG `viewBox` to scale visualizations responsively.

---

### 17. No Analytics or Error Tracking

**Issue:** No visibility into user behavior, errors, or performance issues
- No Sentry, LogRocket, or similar error tracking
- No Google Analytics, Plausible, or similar usage tracking
- If a visualization breaks for users, there's no notification or alert
- Performance metrics (Core Web Vitals) are not monitored

**Files:** None (this is what's missing)

**Impact:**
- Can't detect if the map page is failing silently due to embeddings.json corruption
- Don't know if users are using the ingredient filter or cladogram zoom features
- Mobile performance issues are invisible until someone complains
- Deployment regressions are not caught automatically

**Fix approach:** Add Sentry to the Express server (`server.js`) and to the client-side scripts. Implement Plausible or similar privacy-respecting analytics. Set up alerts for high error rates.

---

## Low-Severity Issues

### 18. Untracked `temp_palette.json` File

**Issue:** A temporary palette file exists but is not in `.gitignore`
- `temp_palette.json` (2.4 KB) is not tracked but should probably be excluded

**Files:** `temp_palette.json`, `.gitignore`

**Impact:**
- Minor: if someone runs a local dev server, this file gets created and shows up in `git status` noise
- If the file contains sensitive user data, it could be accidentally committed

**Fix approach:** Add `temp_palette.json` to `.gitignore`. Also add patterns for other build artifacts (`*.tmp`, `.cache/`, etc.).

---

### 19. Hardcoded Colors Without Central Palette

**Issue:** Color values are scattered throughout HTML and CSS without a central reference
- `public/index.html`: `#7aaa6e` (sour family) appears in multiple places
- `viz/ingredient-pie/recipe-page.html`: `#6FA8DC`, `#f0cd62` are inline in CSS
- Archive visualizations use different color schemes (no consistency)

**Files:** `public/index.html`, `viz/ingredient-pie/recipe-page.html`, `viz/cocktail-cladogram/index-adjustable.html`

**Impact:**
- Changing the sour family color requires edits to multiple files
- No single source of truth for accessibility (color contrast ratios)
- Archive visualizations might use colors that don't match the main viz
- Hard to support dark/light mode or colorblind palettes without major refactoring

**Fix approach:** Define color palette in `src/colors.js` or a CSS custom properties file (`src/palette.css`). Import in all visualizations. Support colorblind mode via CSS variables.

---

### 20. Browser Console May Show Warnings

**Issue:** Embed external fonts with `@import`, which is slower than `<link rel="preload">`
- Lines 16 in multiple HTML files use `@import url(...)` instead of `<link>` tags

**Files:** `public/index.html`, `viz/ingredient-pie/recipe-page.html`, `viz/cocktail-cladogram/index-adjustable.html`

**Impact:**
- Google Fonts CSS is parsed after the initial CSS is loaded; fonts block rendering
- Lighthouse and web.dev tools report this as a performance issue
- Cumulative Layout Shift (CLS) increases as fonts load and text reflows

**Fix approach:** Replace `@import` with preload:
```html
<link rel="preload" href="https://fonts.googleapis.com/css2?family=..." as="style">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=...">
```

---

## Deployment-Specific Risks

### 21. DreamHost Deployment Strategy is Outdated (rsync, not Docker)

**Issue:** Production uses static file rsync to DreamHost, but development uses Docker/Fly.io for staging
- `deploy.sh` syncs `public/` directory via rsync
- `Dockerfile` and `fly.toml` are configured but DreamHost doesn't use them
- `server.js` is never run in production (DreamHost is pure static hosting)

**Files:** `deploy.sh`, `DEPLOYMENT-GUIDE.md`, `Dockerfile`, `fly.toml`, `server.js`

**Impact:**
- The palette API (`server.js`) is never deployed; palette persistence doesn't work in production
- Staging (Fly.io) and production (DreamHost) are completely different architectures; testing doesn't catch drift
- If DreamHost account changes, deployment process must be rewritten
- New developers may spend hours trying to get the server running locally, not realizing it's not used in prod

**Fix approach:** Align production and staging. Either:
1. **Option A (Recommended):** Migrate DreamHost to Fly.io container deployment (or similar). Use Docker for all environments.
2. **Option B:** Remove `server.js` and palette API from development; serve everything as static HTML+JSON to match DreamHost model.
3. Document clearly in README which deployment model is used and why.

---

### 22. No Secrets Management

**Issue:** DreamHost credentials are in documentation and deploy script, with no encryption
- `DEPLOYMENT-GUIDE.md` line 32 lists username `jessec1000` and hostname `iad1-shared-e1-34.dreamhost.com`
- `deploy.sh` would need `.env` to be created manually with these values
- No 1Password, AWS Secrets Manager, or similar for credential rotation

**Files:** `docs/DEPLOYMENT-GUIDE.md`, `deploy.sh`, `.env` (missing)

**Impact:**
- If hostname or username is leaked, attacker can attempt SSH brute-force
- No audit trail of who deployed when
- Rotating DreamHost password is manual and error-prone
- Team members have different SSH keys; no centralized access control

**Fix approach:** 
1. Store DreamHost credentials in 1Password (shared team vault)
2. Reference in deploy script via environment variable or secret manager
3. Use SSH key auth with passphrase-protected keys (already best practice)
4. Document deployment access procedure in team runbook (internal Wiki, not GitHub)

---

## Risk Matrix

| Concern | Severity | Effort to Fix | Do First? |
|---------|----------|---------------|-----------|
| Untracked deployment files | **CRITICAL** | 30 min | **YES** |
| Filesystem path coupling | High | 4 hours | **YES** |
| Giant HTML pages | High | 2 days | After critical |
| Data path dependencies | High | 4 hours | **YES** |
| Missing error handling | High | 8 hours | Soon |
| Backup files in public/ | High | 1 hour | **YES** |
| Unvalidated API input | High | 2 hours | **YES** |
| Font CDN blocking | Medium | 1 hour | Soon |
| Archive bloat | Medium | 1 hour | Soon |
| Incomplete env config | Medium | 2 hours | Soon |
| Role-slot brittleness | Medium | 6 hours | After MVP |
| Perceptual tuning | Medium | 1 day | After MVP |
| No mobile support | Medium | 2 days | After MVP |
| No analytics | Medium | 4 hours | After MVP |
| Hardcoded colors | Low | 2 hours | Refactoring |
| Font import perf | Low | 30 min | Refactoring |
| DreamHost vs Docker mismatch | High | 1 day | Align strategy first |
| No secrets management | High | 4 hours | **YES** |
| Lack of tests | Medium | 3 days | After MVP |
| Responsive design gaps | Medium | 2 days | After MVP |

---

## Recommended Startup Sequence

1. **Today (Critical path to production stability):**
   - Commit untracked files: `server.js`, `package.json`, `Dockerfile`, `fly.toml`, `viz/ingredient-pie/`
   - Remove backup files from `public/data/`; add pattern to `.gitignore`
   - Add schema validation to `/api/palette` PUT endpoint
   - Create `.env.example` with required env vars

2. **This week (Before feature work):**
   - Extract palette storage to a service layer
   - Fix data path references to use centralized asset config
   - Add try-catch with user-facing errors to data loading
   - Implement server-side request logging and error tracking (Sentry)

3. **Before shipping (Reliability):**
   - Test on mobile devices; fix responsive layout gaps
   - Document DreamHost vs. Fly.io deployment strategy (pick one path)
   - Add GitHub Actions CI to validate data files and run linting
   - Document which env vars are needed for each deployment target

4. **After MVP (Polish):**
   - Refactor large HTML files into modular components
   - Implement analytics (Plausible) to understand user behavior
   - Test role-slot and perceptual strategies with A/B testing
   - Self-host critical fonts to improve Core Web Vitals

---

*Concerns audit: 2026-04-20*
