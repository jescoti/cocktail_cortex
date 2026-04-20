# Technology Stack

**Analysis Date:** 2026-04-20

## Languages

**Primary:**
- JavaScript (ES6+) - Frontend visualization and browser-based UI
- HTML5 - Page structure and semantic markup
- CSS3 - Styling with custom properties and flexbox/grid layouts

**Secondary:**
- JSON - Data format for recipes, embeddings, taxonomy, and configuration
- Python 3.12 - Archived analysis scripts (not active in current stack)

## Runtime

**Environment:**
- Node.js 22 (Alpine Linux-based, from `Dockerfile`)

**Package Manager:**
- npm
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- Express.js ^4.21.0 - Node.js web server for serving static assets and palette API endpoints

**Frontend (No framework):**
- Vanilla JavaScript - Direct DOM manipulation, SVG rendering, and event handling
- SVG (Scalable Vector Graphics) - Cladogram tree visualization rendered directly in HTML

**Build/Dev:**
- No build tool (direct HTML/JS files, no webpack/rollup/vite)

## Key Dependencies

**Critical:**
- express ^4.21.0 - HTTP server framework
  - Serves static files from `public/` and `viz/` directories
  - Provides `/api/palette` and `/api/palette` endpoints for reading/writing palette configuration
  - Enforces JSON body size limit of 64kb via `express.json()`

## Configuration

**Environment:**
- `NODE_ENV` - Set to "production" in `fly.toml`
- `PORT` - Default 3000, configurable via environment variable
- `PALETTE_PATH` - Path to JSON file storing palette state
  - Default: `data/palette.json` (local)
  - Production: `/data/palette.json` (mounted volume in Fly.io)

**Build:**
- `Dockerfile` - Multistage Node.js 22-Alpine image
  - Installs dependencies with `npm install --production`
  - Exposes port 3000
  - Mounts data volume at `/data` for persistent palette storage

## Platform Requirements

**Development:**
- Node.js 22+ (Alpine-compatible)
- npm for dependency management
- Standard POSIX filesystem for reading/writing JSON data files

**Production:**
- Fly.io (container deployment platform)
- Shared CPU with 256MB RAM allocation
- San Jose region (primary_region: "sjc")
- Persistent volume mount at `/data` for palette state
- HTTPS enforcement enabled (`force_https = true`)
- Auto-scaling disabled (`min_machines_running = 0`)

## Data Files

**Static Data (version controlled):**
- `data/recipes.json` - Recipe definitions with ingredients and methods
- `data/embeddings.json` - Vector embeddings for recipes
- `data/taxonomy.json` - Ingredient taxonomy and classification
- `public/data/` - Copy of above for serving to frontend

**Runtime Data (generated/mutable):**
- `temp_palette.json` - Temporary palette state (untracked)
- `/data/palette.json` - Persisted palette configuration on production (mounted volume)

## Frontend Assets

**Static Resources:**
- `public/index.html` - Main cladogram visualization page
- `public/manifest.json` - PWA manifest (standalone mode, no external icon requirements)
- `public/icon-*.png` - App icons for PWA
- `public/favicon.png` - Favicon
- `viz/ingredient-pie/recipe-page.html` - Recipe card visualization (demo)
- `viz/cocktail-cladogram/` - Cladogram visualization assets

**Fonts (CDN):**
- Google Fonts via `@import url('https://fonts.googleapis.com/css2?...')`
  - Playfair Display (serif) - Headings
  - JetBrains Mono (monospace) - UI labels and metadata
  - DM Sans (sans-serif) - Body text

---

*Stack analysis: 2026-04-20*
