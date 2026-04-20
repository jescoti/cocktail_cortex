# External Integrations

**Analysis Date:** 2026-04-20

## APIs & External Services

**Fonts:**
- Google Fonts API - Serves typefaces (Playfair Display, JetBrains Mono, DM Sans)
  - Client: CSS `@import url(...)` in `public/index.html`
  - No authentication required

## Data Storage

**Databases:**
- None - This is a client-side visualization application

**File Storage:**
- Local Filesystem (development)
  - Path: `data/palette.json`
  - Format: JSON
  - Client: Node.js `fs` module

- Fly.io Persistent Volume (production)
  - Mount Point: `/data/palette.json`
  - Format: JSON
  - Client: Node.js `fs` module
  - Configured in `fly.toml` under `[mounts]`

**Caching:**
- Browser HTTP caching via Express.js static file serving
- No dedicated caching service

## Authentication & Identity

**Auth Provider:**
- None currently active

**Legacy:**
- Reddit OAuth callback handler exists at `public/reddit-callback.html` (archived/inactive)
- No active authentication system in production stack

## Monitoring & Observability

**Error Tracking:**
- None detected

**Logs:**
- Console logging only via `console.log()` in `server.js`
  - Example: `console.log('Cocktail Cartography listening on port ${PORT} ...')`

## CI/CD & Deployment

**Hosting:**
- Fly.io
  - App name: `cocktail-cartography`
  - Region: San Jose (sjc)
  - Configuration: `fly.toml`

**CI Pipeline:**
- None detected (no GitHub Actions, GitLab CI, or similar)

**Deployment Method:**
- Fly.io CLI or git push (implicit via `fly.toml` configuration)
- Auto-scaling configured (min_machines_running: 0, auto_stop/auto_start enabled)

## Environment Configuration

**Required env vars:**
- `NODE_ENV` - Set to "production" in Fly.io deployment
- `PORT` - Optional, defaults to 3000
- `PALETTE_PATH` - Optional, defaults to `data/palette.json` locally or `/data/palette.json` in production

**Secrets location:**
- No secrets required or detected in codebase
- All data is public (recipes, ingredients, embeddings)

## Webhooks & Callbacks

**Incoming:**
- None detected

**Outgoing:**
- None detected

## API Endpoints (Internal)

**GET /api/palette**
- Returns current palette configuration as JSON
- Reads from `PALETTE_PATH`
- Returns empty object `{}` if file not found
- Response type: `application/json`

**PUT /api/palette**
- Updates palette configuration
- Accepts JSON body (max 64kb)
- Creates directory structure if missing
- Persists to `PALETTE_PATH`
- Response: `{ ok: true }` on success, error object on failure

## Static File Serving

**Root:** `public/` and `viz/` directories via Express.js static middleware
- Serves `index.html` (cladogram visualization)
- Serves recipe cards and other visualizations
- Serves data files (recipes.json, embeddings.json, taxonomy.json)
- Serves PWA manifest and app icons

**Redirect:** Root path `/` redirects to `/viz/ingredient-pie/recipe-page.html`

---

*Integration audit: 2026-04-20*
