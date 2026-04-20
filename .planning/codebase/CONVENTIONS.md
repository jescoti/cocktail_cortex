# Coding Conventions

**Analysis Date:** 2026-04-20

## Naming Patterns

**Files:**
- Python scripts: `snake_case.py` (e.g., `build_embeddings.py`, `generate_cluster_analysis.py`)
- HTML files: `lowercase-kebab-case.html` (e.g., `recipe-page.html`, `index-adjustable.html`)
- JavaScript: Inline within HTML files, no separate .js convention observed
- Data files: `snake_case.json` and `snake_case.xlsx` (e.g., `embeddings.json`, `ingredients.xlsx`)

**Functions:**
- Python: `snake_case_function()` (e.g., `get_flavor_vector()`, `recipe_total_ml()`)
- JavaScript: `camelCaseFunction()` (e.g., `setupPanZoom()`, `positionTooltip()`, `showTooltip()`)

**Variables:**
- Python: `snake_case` for local variables and module constants
- JavaScript: `camelCase` for function parameters and local variables
- JavaScript: `UPPER_CASE` for DOM elements and singleton config (e.g., `MIN`, `MAX`, `pinnedNodeId`)
- Constants in Python: All caps with underscores (e.g., `FLAVOR_DIMS`, `FLAVOR_DIM_INDEX`, `ROLE_GROUPS`)

**Types:**
- No TypeScript; JavaScript is untyped
- Python uses docstring annotations and type hints in function signatures (see `scripts/build_embeddings.py` lines 47-52)

## Code Style

**Formatting:**
- No Prettier or ESLint configuration detected
- Python: 4-space indentation (observed in all `.py` scripts)
- JavaScript: 2-space indentation (observed in inline scripts within HTML)
- No automated linting or formatting enforcement; style is manual

**Linting:**
- None detected; `.eslintrc*` and `.prettierrc` files do not exist

**Comment Style:**
- Python: Docstring headers with triple quotes for module/function descriptions (e.g., `"""Build the comprehensive data JSON..."""`)
- Python: Inline comments with `#` for clarification
- JavaScript: Double-slash comments `//` for inline notes; no docstring convention observed
- Section dividers in Python use comment blocks with dashes (`# ────────────────────────`) for visual organization

## Import Organization

**Python:**
- Standard library imports first (e.g., `import json`, `import sys`)
- Third-party imports next (e.g., `import numpy`, `import matplotlib`)
- Local imports last (e.g., `from loaders import FLAVOR_DIMS, INGREDIENTS, RECIPES`)
- Observed in `scripts/build_embeddings.py` lines 11-20

**JavaScript:**
- No module imports; all code is inline within HTML files
- DOM access via `document.getElementById()` and `document.querySelector()`
- External libraries loaded via HTML `<script>` tags (D3.js, plotly.js observed indirectly in viz files)

## Error Handling

**Patterns:**
- Python: Try-catch with explicit error messages; e.g., `try: ... except ImportError: print("ERROR: ..."); sys.exit(1)` (see `scripts/build_embeddings.py` lines 22-27)
- JavaScript: Silent failures or optional access patterns; e.g., `.get()` methods return falsy values rather than throwing
- Express.js (Node.js): Callback-based error handling with early returns; e.g., `if (err) return res.status(500).json({ error: err.message })` (see `server.js` lines 14-16, 29-31)

## Logging

**Framework:** `console.log()` for JavaScript; `print()` for Python

**Patterns:**
- Server startup message: `console.log()` with interpolated port and path (see `server.js` line 44)
- Python scripts: Print error messages to stdout before exit
- No structured logging framework (Winston, Pino, etc.) detected

## Comments

**When to Comment:**
- Python scripts include module-level docstrings explaining purpose and usage
- Section dividers mark major algorithm boundaries in Python (e.g., "# Strategy 1: BLEND" in `build_embeddings.py` line 59)
- Inline comments explain non-obvious logic (e.g., the `punch_weight` calculation in README.md)
- JavaScript comments are sparse; only used for high-level logical sections

**JSDoc/TSDoc:**
- Not used; Python uses regular docstrings instead
- JavaScript has no equivalent documentation convention

## Function Design

**Size:**
- Python functions average 10-30 lines for vectorization strategies
- JavaScript event handlers and helper functions are concise (5-15 lines)
- No explicit line-length limits observed; longest functions are data transformation pipelines

**Parameters:**
- Python: Functions accept structured dicts (e.g., `recipe: dict`) and return numpy arrays or dicts
- JavaScript: Event handlers accept native browser event objects; helper functions accept numeric or string primitives
- Named parameters via dict destructuring not observed; positional arguments and named dict keys are standard

**Return Values:**
- Python: Explicit returns of numpy arrays, dicts, or floats; functions are pure (no side effects)
- JavaScript: Returns objects/arrays for data, or void for DOM mutations
- Callback-based async in Express: Early returns with `res.json()` or `res.status().json()`

## Module Design

**Exports:**
- Python: Module-level variables and functions loaded via `from ... import ...` (e.g., `from loaders import FLAVOR_DIMS`)
- JavaScript: No explicit exports; all code is global scope within HTML files
- No barrel files or re-export patterns observed

**Barrel Files:**
- Not used; data loading is ad-hoc via `json.load()` and fetch APIs

## Data File Conventions

**JSON Structure:**
- Recipe data: Flat dictionary with cocktail name → recipe object (e.g., `{"daiquiri": {...}, "mojito": {...}}`)
- Embedding data: Top-level keys for `recipes`, `strategies`, and `clusterings`; nested dicts for strategy-specific vectors
- Clustering results: Silhouette scores, cluster assignments, and member lists stored as sibling keys

**File Paths:**
- Data files live in `data/` for source data (used by build scripts)
- Generated/output data lives in `public/data/` (served to the frontend)
- Backup copies use `_backup` suffix (e.g., `embeddings_backup.json`)

---

*Convention analysis: 2026-04-20*
