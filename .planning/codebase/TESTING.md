# Testing Patterns

**Analysis Date:** 2026-04-20

## Test Framework

**Status: No testing framework detected**

This project has no automated test suite. Search for test files, Jest/Vitest configuration, pytest setup, or coverage enforcement returned no results.

**Indicators of absence:**
- No `.test.js`, `.spec.js`, `.test.py`, or `.spec.py` files in the repository
- No `jest.config.js`, `vitest.config.ts`, or `pytest.ini`
- No `@testing-library/react` or `@testing-library/jest-dom` in `package.json`
- No test command in `package.json` (only `"start": "node server.js"`)
- `.gitignore` includes `.pytest_cache/` and `coverage/` but these directories do not exist in the repo

**Coverage:**
- No `.coverage-thresholds.json` file
- No coverage requirements enforced

## Test File Organization

**Location:** Not applicable — no test files exist

## Test Structure

**Not applicable** — no tests to structure

## Mocking

**Not applicable** — no test framework present

## Fixtures and Factories

**Not applicable** — no test fixtures or factories

## Manual Verification Approach

The project relies on manual verification and visual inspection for quality assurance:

1. **Data Validation Scripts:** Python scripts like `scripts/comprehensive_clustering_analysis.py` and `scripts/analyze_tau_clusters.py` generate analysis output and visualizations that are manually inspected for correctness
2. **Embedding Validation:** `scripts/build_embeddings.py` outputs vectorization results to `data/embeddings.json` which is then visually verified in the browser
3. **Visualization Testing:** HTML/JavaScript visualization code in `public/index.html` and `viz/ingredient-pie/recipe-page.html` is tested by running the server and inspecting the rendered output

## Coverage

**Requirements:** None enforced

## Test Types

**Unit Tests:** Not used

**Integration Tests:** Not used

**E2E Tests:** Not used

**Visual/Manual Testing:**
The primary validation occurs in the analysis scripts and the visualization rendering:

- **Python Data Pipeline:** Scripts read from `data/recipes.json` and `data/ingredients.xlsx`, transform via vectorization strategies, and write results to `data/embeddings.json` and clustering JSON files. Correctness is verified by examining the output JSON structure and running analysis notebooks
- **Visualization:** The Express server (`server.js`) serves static HTML/JavaScript with embedded D3 or custom canvas rendering. Visual behavior is tested manually in browsers

## Build and Verification

**Run command for server:**
```bash
node server.js
```

**Data pipeline command:**
```bash
.venv/bin/python scripts/build_embeddings.py
```

**Quick local test:**
```bash
python -m http.server 8000  # Run in repo root, then visit http://localhost:8000/
```

## Async Testing

**Not applicable** — no test framework

## Error Testing

**Not applicable** — no test framework

## Key Testing Considerations for Contributors

When modifying the codebase:

1. **Python Scripts:** Run the modified script manually and inspect the generated JSON output
   - File: `scripts/build_embeddings.py` (outputs `data/embeddings.json`)
   - File: `scripts/generate_cluster_analysis.py` (outputs visualization SVG)
   - Verify output structure and data integrity before committing

2. **Express Server:** Start the server and verify API endpoints respond correctly
   - File: `server.js`
   - Test `GET /api/palette` (should return `{}` if file doesn't exist)
   - Test `PUT /api/palette` with JSON body (should create/update `data/palette.json`)

3. **Frontend JavaScript:** Load HTML pages in a browser and verify interactive behavior
   - File: `public/index.html` (tabbed cladogram visualization)
   - File: `viz/ingredient-pie/recipe-page.html` (recipe card grid with palette editor)
   - Test pan/zoom, tooltips, interactive controls

4. **Data Integrity:** After running build scripts, validate that:
   - All 102 cocktails are present in output
   - Embedding vectors have correct dimensions (15, 22, or 60 depending on strategy)
   - Cluster assignments reference valid cocktail names
   - Silhouette scores are within [-1, 1] range

---

*Testing analysis: 2026-04-20*
