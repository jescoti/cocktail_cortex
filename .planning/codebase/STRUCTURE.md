# Codebase Structure

**Analysis Date:** 2026-04-20

## Directory Layout

```
cocktail_cartography/
├── server.js                 # Express server entry point
├── package.json              # Node.js dependencies (express)
├── Dockerfile                # Container build (node:22-alpine)
├── fly.toml                  # Fly.io deployment config
├── deploy.sh                 # Manual deployment script
├── README.md                 # Project documentation
├── public/                   # Web-served static assets
│   ├── index.html            # Tabbed cladogram (homepage redirect target)
│   ├── map/
│   │   ├── index.html        # 2D clustering scatter plot
│   │   ├── about.html        # General info
│   │   ├── about_data.html   # Data methodology
│   │   ├── about_cocktail.html
│   │   └── about_curious.html
│   ├── data/
│   │   ├── recipes.json      # Cocktail recipes (3,107 lines)
│   │   ├── embeddings.json   # 2D coordinates (81,463 lines)
│   │   ├── taxonomy.json     # Ingredient hierarchy
│   │   ├── recipes_backup.json
│   │   └── embeddings_backup.json
│   ├── terms.html
│   ├── privacy.html
│   ├── reddit-callback.html  # OAuth callback (unused?)
│   ├── manifest.json         # PWA manifest
│   └── [icons]               # favicon.png, icon-*.png
├── viz/                      # Visualization components
│   ├── cocktail-cladogram/
│   │   ├── index-adjustable.html  # Cladogram variant (unused?)
│   │   ├── recipes.json           # Local copy of recipes
│   │   ├── archive/               # Historical versions (v2, v3, v4)
│   │   └── [xlsx, md files]       # Documentation
│   └── ingredient-pie/
│       ├── recipe-page.html       # Recipe card interface (active)
│       ├── demo.html              # Standalone demo
│       ├── HANDOFF-*.md           # Implementation notes
│       └── LAYOUT_NOTES.md
├── scripts/                  # Data generation (Python)
│   ├── build_embeddings.py
│   ├── build_embeddings_tau.py
│   ├── analyze_*.py          # Analysis & exploration (21+ files)
│   ├── create_*.py           # Visualization generation
│   └── __pycache__/
├── data/                     # Runtime data (Python working dir)
├── docs/                     # Documentation
│   └── plans/
├── archive/                  # Historical & stale code
│   ├── fly-io/               # Old Fly.io setup
│   └── clustering-exploration/  # Pre-tabbed cladogram work
├── .planning/                # GSD codebase analysis output
│   └── codebase/
├── .claude/                  # Claude Code project settings
├── .venv/                    # Python virtual environment
└── .git/                     # Version control
```

## Directory Purposes

**Root `cocktail_cartography/`:**
- Purpose: Project root
- Contains: Server, config files, deployment artifacts
- Key files: `server.js`, `package.json`, `Dockerfile`, `fly.toml`

**`public/`:**
- Purpose: Web-served public assets (Express `express.static()` mount point)
- Contains: HTML pages (cladogram, map, info pages), data JSON files, PWA manifest, favicons
- Key files: 
  - `index.html` — Homepage/cladogram view
  - `map/index.html` — Clustering scatter plot
  - `data/*.json` — Recipes, embeddings, taxonomy

**`public/map/`:**
- Purpose: Clustering map visualization pages
- Contains: Main scatter plot, about/info pages
- Key files: `index.html` (D3.js rendering), about pages (static HTML)

**`public/data/`:**
- Purpose: Cocktail metadata used by visualizations
- Contains: JSON files (recipes, embeddings, taxonomy) + backups
- Key files:
  - `recipes.json` (3,107 lines): Cocktail name → {method, served, components: [{ingredient, role, ml}], garnish}
  - `embeddings.json` (81,463 lines): Cocktail name → {x, y} coordinates for 2D visualization
  - `taxonomy.json` (116 lines): Hierarchical ingredient categories

**`viz/`:**
- Purpose: Visualization components (not directly served; some copied to production)
- Contains: HTML pages, recipes data, archived versions
- Subdirs:
  - `cocktail-cladogram/`: Cladogram (tree) visualization (mostly archived)
  - `ingredient-pie/`: Recipe card interface (active, served as homepage redirect)

**`viz/ingredient-pie/`:**
- Purpose: Recipe card visualization component
- Contains: Active recipe-page HTML, demo page, layout/handoff docs
- Key files: `recipe-page.html` (self-contained, embedded styles/scripts)

**`scripts/`:**
- Purpose: Data generation and analysis (run pre-deployment, not in production)
- Contains: 24+ Python scripts for embeddings, clustering, visualization generation
- Key patterns:
  - `build_embeddings*.py`: Generate cocktail coordinates
  - `analyze_*.py`: Cluster analysis, heatmaps, memberships
  - `create_*.py`: Generate HTML/visualization outputs
  - Output: JSON files, HTML analysis pages, visualization data

**`data/`:**
- Purpose: Working directory for Python scripts, runtime palette storage
- Contains: Generated embeddings, analysis JSON, user palette.json
- Key files: `palette.json` (created by PUT `/api/palette`, read by recipe-page.html)

**`docs/`:**
- Purpose: Documentation and planning
- Contains: Markdown files, subdirectories for plans
- Key files: README.md (root), CLAUDE.md (project instructions)

**`archive/`:**
- Purpose: Stale code, old implementations, exploration
- Contains: Previous Fly.io setup, clustering-exploration work, historical cladogram versions
- Status: Not used in production; kept for reference

## Key File Locations

**Entry Points:**

- `server.js` (Node.js server): Starts Express, mounts static dirs, handles /api/palette
- `public/index.html` (HTML): Tabbed cladogram (sour/stirred families) — served after root redirect
- `viz/ingredient-pie/recipe-page.html` (HTML): Recipe card UI — actual homepage target
- `public/map/index.html` (HTML): Clustering scatter plot visualization

**Configuration:**

- `package.json`: Node.js dependencies (express)
- `Dockerfile`: Container image spec
- `fly.toml`: Fly.io deployment settings (app name, region, mount, HTTP config)
- `.claude/settings.local.json`: Claude Code project settings (local)
- `CLAUDE.md`: Project instructions (metaswarm workflow, testing, quality gates)

**Core Logic:**

- `public/index.html` (lines 200–1100): Cladogram rendering, pan/zoom, tooltips, tab switching
- `public/map/index.html` (lines 1400–2491): D3.js scatter plot, force simulation, ingredient filters
- `viz/ingredient-pie/recipe-page.html` (lines 300–1500): Recipe cards, palette management, localStorage sync

**Data:**

- `public/data/recipes.json`: Cocktail recipes (keyed by name)
- `public/data/embeddings.json`: 2D coordinates (keyed by cocktail name)
- `public/data/taxonomy.json`: Ingredient hierarchy (nested categories)

**Testing:**

- No test files detected (no *.test.js, *.spec.js)
- No test framework configured (no jest.config, vitest.config, mocha files)

## Naming Conventions

**Files:**

- `index.html`: Default page for directory (used for `/`, `/map/`, `/viz/ingredient-pie/`)
- `*.json`: Data files (recipes, embeddings, taxonomy, palette)
- `about*.html`: Info pages (about.html, about_data.html, about_cocktail.html, about_curious.html)
- `*-*.html`: Hyphenated component names (recipe-page, cladogram, ingredient-pie, reddit-callback)
- `*.py`: Python scripts (build_embeddings, analyze_clusters, create_visualizations)

**Directories:**

- lowercase with hyphens: `public/`, `scripts/`, `viz/`, `data/`, `docs/`, `archive/`
- nested components: `viz/cocktail-cladogram/`, `viz/ingredient-pie/`, `public/map/`

**JavaScript/HTML IDs:**

- kebab-case: `#palette-bar`, `#scatter`, `#explanation-panel`, `#legend-root`
- Prefixed descriptors: `#btn-download`, `#ingredient-panel-body`, `.ing-group-toggle`

**CSS Classes:**

- kebab-case: `.family-section`, `.tab-btn`, `.legend-item`, `.tooltip`, `.control-panel`
- Semantic prefixes: `.palette-`, `.tree-`, `.legend-`, `.tooltip-`, `.export-`, `.control-`

**Data Keys:**

- snake_case: `old_tom_gin`, `sweet_vermouth`, `lemon_twist`, `lemon_juice`, `ginger_beer`
- Hierarchical in taxonomy: nested JSON objects grouped by category

## Where to Add New Code

**New Feature (Visualization/Page):**
- Primary code: Create `.html` file in `public/` or `viz/[component-name]/`
- Data dependencies: Reference existing JSON from `public/data/`
- Pattern: Self-contained HTML with embedded `<style>` and `<script>` (no bundler)
- Serve: Add route in `server.js` if needed, or place in `public/` for automatic serving

**New Data Endpoint:**
- Implementation: Add GET/POST/PUT route in `server.js` (lines 12–35 show pattern)
- Filesystem: Store in `data/` directory; use `PALETTE_PATH` env var pattern for configurability
- Error handling: Return 400 for invalid input, 500 for I/O errors, empty `{}` for missing files

**New Cocktail or Ingredient:**
- Recipe data: Update `public/data/recipes.json` (add entry keyed by name)
- Embedding: Regenerate via `scripts/build_embeddings.py` (requires Python + dependencies)
- Taxonomy: Update `public/data/taxonomy.json` if new category needed

**Utility Function:**
- Shared helpers: Embed in visualizations directly (no shared JS library)
- Pattern: Define functions in `<script>` block, keep self-contained per file

**Analysis/Exploration:**
- Scripts: Add Python file to `scripts/` (follow `build_*.py` or `analyze_*.py` naming)
- Output: Place generated data in `public/data/` or `data/`, not in `scripts/`

## Special Directories

**`archive/`:**
- Purpose: Stale code, historical explorations, unused variants
- Generated: No (manually committed)
- Committed: Yes
- Cleanup: Safe to delete if nothing references it; currently kept for context

**`.planning/codebase/`:**
- Purpose: GSD codebase analysis output (ARCHITECTURE.md, STRUCTURE.md, etc.)
- Generated: Yes (by `/gsd-map-codebase` orchestrator)
- Committed: Typically yes (depends on workflow)

**`.venv/`:**
- Purpose: Python virtual environment
- Generated: Yes (`python3 -m venv .venv`)
- Committed: No (in .gitignore)

**`scripts/__pycache__/`:**
- Purpose: Python bytecode cache
- Generated: Yes
- Committed: No (in .gitignore)

**`public/data/`:**
- Purpose: Runtime data, static JSON
- Generated: Partially (via Python scripts pre-deployment)
- Committed: Yes (recipes, embeddings, taxonomy are committed; backups are reference)

**`data/`:**
- Purpose: Working directory for Python, runtime writes (palette.json)
- Generated: Partially (scripts read/write here; server.js writes palette.json)
- Committed: Selectively (palette.json is typically git-ignored)

---

*Structure analysis: 2026-04-20*
