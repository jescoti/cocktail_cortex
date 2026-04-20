# Architecture

**Analysis Date:** 2026-04-20

## Pattern Overview

**Overall:** Multi-page Single Page Application (SPA) with Express static server backend

**Key Characteristics:**
- Express.js serves static HTML visualizations from disk
- Client-side data hydration via JSON files and D3.js visualizations
- Palette persistence via REST API (`/api/palette`) with filesystem storage
- Two primary visualization experiences accessed via separate pages
- Python scripts generate data (embeddings, recipes, taxonomy) pre-deployment

## Layers

**Server Layer:**
- Purpose: Serve static assets, handle palette API requests (GET/PUT), manage redirects
- Location: `server.js`
- Contains: Express routing, file I/O for palette persistence, static directory mounting
- Depends on: `express`, filesystem, `path`, `fs` modules
- Used by: HTTP clients (browsers)

**Static Asset Layer:**
- Purpose: Deliver HTML pages and their embedded JavaScript/CSS to clients
- Location: `public/`, `viz/`
- Contains: Self-contained HTML files with embedded `<style>` and `<script>` blocks
- Depends on: CDN-hosted D3.js, Google Fonts
- Used by: Browser renderer

**Data Layer:**
- Purpose: Provide cocktail metadata, embeddings, and ingredient taxonomy
- Location: `public/data/`
- Contains: JSON files (recipes, embeddings, taxonomy)
- Key files:
  - `recipes.json`: Cocktail recipes with ingredients, methods, roles, volumes
  - `embeddings.json`: 2D coordinates for cocktails (81,463 lines, computed via Python)
  - `taxonomy.json`: Hierarchical ingredient categories and types
- Depends on: Python scripts (generation only)
- Used by: Client-side visualizations (D3.js)

**Visualization Layer:**
- Purpose: Render interactive cocktail visualizations with user interaction
- Location: `viz/ingredient-pie/`, `public/map/`, `public/index.html`
- Contains: Standalone HTML files with D3.js code, pan/zoom handlers, tooltip logic
- Depends on: D3.js v7, data from `public/data/`
- Used by: Users through browsers

**API Layer:**
- Purpose: Persist user color palette preferences
- Location: `server.js` routes `/api/palette` (GET, PUT)
- Contains: Express route handlers reading/writing `PALETTE_PATH`
- Depends on: Filesystem, `PALETTE_PATH` environment variable (defaults to `data/palette.json`)
- Used by: Client-side palette management code in visualizations

## Data Flow

**Page Load → Visualization Render:**

1. Browser requests `/` (root)
2. `server.js` redirects to `/viz/ingredient-pie/recipe-page.html`
3. Server serves `recipe-page.html` (static file via Express)
4. HTML loads: D3.js from CDN, Google Fonts from CDN
5. JavaScript in `recipe-page.html`:
   - Fetches `/api/palette` to retrieve saved color scheme
   - Reads embedded recipe data (baked into HTML as JSON object)
   - Renders recipe cards with color-coded ingredient roles
   - Sets up palette editor with localStorage persistence

**Clustering Map View:**

1. Browser navigates to `/map/` or `/public/map/index.html`
2. Server serves `public/map/index.html`
3. JavaScript in `public/map/index.html`:
   - Fetches `../data/embeddings.json` via `d3.json()` 
   - Fetches `../data/taxonomy.json` via `d3.json()`
   - Renders 2D scatter plot of cocktails using D3 force simulation for labels
   - Supports ingredient group filters and clustering strategy selection
   - Shows bottle and cocktail panels on sidebar

**Tabbed Cladogram (Homepage):**

1. Browser loads `/public/index.html`
2. JavaScript renders two tabs: "SOUR Family" and "STIRRED Family"
3. Each tab contains an SVG cladogram tree showing cocktail relationships
4. Each node is interactive:
   - Hover shows tooltip with ingredients and quantities
   - Click pins tooltip and allows further inspection
   - Pan/zoom supported (wheel scroll, pinch on mobile)
5. Color scheme reflects cocktail family: sour (green) or stirred (brown)

**Palette Persistence Flow:**

1. User edits colors in palette bar (localStorage synced in `recipe-page.html`)
2. User clicks "Download palette" or programmatic API call
3. JavaScript calls `fetch('/api/palette', {method: 'PUT', body: JSON.stringify(palette)})`
4. `server.js` receives PUT request:
   - Validates JSON body
   - Creates directory if needed (mkpath)
   - Writes to `PALETTE_PATH` (default: `data/palette.json`)
5. Next session loads palette via GET `/api/palette`

**State Management:**
- **Server state:** Palette file on disk (`data/palette.json`)
- **Client state:** 
  - localStorage key `'cocktail-palette-v1'` for active palette
  - Transient DOM state for tooltip visibility, pan/zoom transform
  - No session persistence; state resets on page reload

## Key Abstractions

**Visualization Container:**
- Purpose: Provides unified layout for SVG canvas, legend, and controls
- Examples: 
  - `public/index.html`: Tab bar + tree container + legend bar + footer
  - `public/map/index.html`: D3 SVG + left sidebar panels + right control panel
  - `viz/ingredient-pie/recipe-page.html`: Header + palette bar + recipe grid + popover

**Cocktail Node (Cladogram):**
- Purpose: Represents a single cocktail in the family tree
- Location: `public/index.html` (SVG group rendering)
- Pattern: Interactive group (`<g>`) with:
  - Circle (node visual)
  - Text label
  - Event listeners (mouseover, click, mouseleave)
  - Pinning mechanism via `pinnedNodeId` global

**D3 Force Simulation (Clustering Map):**
- Purpose: Position ingredient labels without overlap
- Location: `public/map/index.html`
- Pattern: `d3.forceSimulation()` with:
  - `forceCollide()` to prevent label overlap
  - `forceX()` and `forceY()` to anchor labels to cocktail dot position
  - Configurable collision radius and force strength

**Palette Synchronization:**
- Purpose: Keep color scheme consistent across sessions and exports
- Location: `viz/ingredient-pie/recipe-page.html` and `server.js`
- Pattern: 
  - Server: Disk file as source of truth
  - Client: localStorage as working copy
  - API: PUT endpoint to persist changes back to disk

## Entry Points

**Root URL `/` → Tabbed Cladogram:**
- Location: `server.js` line 39–41
- Triggers: HTTP GET to `/`
- Responsibilities: Redirect to `/viz/ingredient-pie/recipe-page.html`
- Actual file served: `viz/ingredient-pie/recipe-page.html`

**Clustering Map `/map/`:**
- Location: Static file served by Express
- Actual file: `public/map/index.html`
- Triggers: Direct navigation or click from homepage
- Responsibilities: Render 2D embedding scatter plot with ingredient filters

**Cladogram Tabbed View `/viz/ingredient-pie/recipe-page.html`:**
- Location: `viz/ingredient-pie/recipe-page.html`
- Triggers: Root redirect or direct navigation
- Responsibilities: 
  - Render recipe card interface with ingredient role colors
  - Manage palette editor (download, upload, reset)
  - Sync palette with server API

**Homepage Index `/public/index.html`:**
- Location: `public/index.html`
- Triggers: Direct navigation or old links
- Responsibilities:
  - Render two-tab cladogram (sour/stirred families)
  - Handle pan/zoom on trees
  - Display tooltips with recipe details

**Palette API `/api/palette`:**
- Location: `server.js` lines 12–35
- GET: Retrieve palette from `PALETTE_PATH`
- PUT: Save palette to `PALETTE_PATH`
- Error handling: 404 (missing file returns empty `{}`), 400 (invalid body), 500 (I/O errors)

## Error Handling

**Strategy:** Fail-open with graceful degradation

**Patterns:**

1. **Missing Palette (GET `/api/palette`):**
   - Check: `if (err.code === 'ENOENT')`
   - Response: Return empty JSON `{}`
   - Behavior: Client uses default colors; user can upload custom palette

2. **Invalid PUT Body:**
   - Check: `if (!body || typeof body !== 'object')`
   - Response: 400 Bad Request
   - Behavior: Client shows error; palette remains unchanged

3. **I/O Errors (mkdir, writeFile):**
   - Catch: Filesystem errors passed to Express error handlers
   - Response: 500 Internal Server Error with message
   - Behavior: Client shows error; user can retry

4. **Data Loading (D3.js):**
   - Location: `public/map/index.html` lines 2439–2491
   - Pattern: `.then(data => {...}).catch(err => {...})`
   - Behavior: Display error message in UI instead of crashing

5. **Pan/Zoom (Cladogram):**
   - Pattern: All touch/wheel events use `e.preventDefault()` in passive: false listeners
   - Fallback: Zoom clamped to [0.3, 6.0] to prevent excessive scaling

## Cross-Cutting Concerns

**Logging:** 
- Server-side: Console.log on startup (port, palette path)
- Client-side: None; use browser DevTools console

**Validation:**
- Server: Type check on PUT body (`typeof body !== 'object'`)
- Client: None explicit; relies on JSON schema assumptions

**Authentication:** 
- None; public application
- Palette API has no auth; anyone can GET/PUT palette file

**Accessibility:**
- Semantic HTML (header, nav implied by structure)
- Color-blind safe palette (uses varied hue + saturation)
- Touch events supported (pinch-zoom, tap on cladogram)
- Keyboard not explicitly handled (focus on mouse/touch)

---

*Architecture analysis: 2026-04-20*
