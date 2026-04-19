# archive/

This directory holds material that is **no longer part of the live project** but is preserved for reference.

The live site is built from `public/` and deployed to DreamHost (cocktail-cartography.com). See `docs/DEPLOYMENT-GUIDE.md` for the canonical deploy process.

## What's here

- **`clustering-exploration/`** — Earlier analysis HTMLs, the SVG output sweeps from the clustering parameter exploration (alpha, tau, k, dbscan/spectral/hierarchical variants), the scripts that produced the parameter-sweep visualizations (`analyze_flavor_cooccurrence.py`, `analyze_low_cooccurrence.py`), and the long-form writeups that came out of that work (`cluster_names_audit*.md`, `clustering_summary.md`, `SPEC_clustering_viz.md`, `cocktail_project_context.md`). The HTMLs render relative paths into `viz/` (preserved structure), so they still work if opened locally.

- **`python-harness/`** — `__main__.py`, `loaders.py`, `utils.py` — the original Python validation harness for distance/clustering math. Superseded by the build pipeline in `scripts/`.

- **`about-root-duplicates/`** — The four `About-*.md` reader-level pages had duplicates at the repo root and at `public/map/`. Only the `public/map/` copies are served; the root copies were stale and live here now.

- **`fly-io/`** — Legacy Fly.io staging stack (`Dockerfile`, `fly.toml`, `server.js`, `package.json`, `package-lock.json`, `.dockerignore`). Fly served the old `viz/index.html` which is also archived. Production is DreamHost-only now.

- **`deploy-docs-legacy/`** — `DEPLOY_DREAMHOST.md` and `DOMAIN_SETUP.md` from the repo root. Consolidated into `docs/DEPLOYMENT-GUIDE.md`.

## Active code lives elsewhere

| Live thing | Location |
|---|---|
| Deployed site (DreamHost) | `public/` |
| Cladogram homepage source | `viz/cocktail-cladogram/` |
| Ingredient pie viz (in progress) | `viz/ingredient-pie/` |
| Build/data scripts | `scripts/` |
| Source data (xlsx, json) | `data/` |
| Project docs | `docs/` |
| Deploy script | `deploy.sh` |
| Deploy guide | `docs/DEPLOYMENT-GUIDE.md` |
