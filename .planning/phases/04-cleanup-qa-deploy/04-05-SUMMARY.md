---
phase: 04-cleanup-qa-deploy
plan: 05
completed: 2026-04-20
status: passed
requirements: [SHIP-06, SHIP-07]
---

# Plan 04-05: DreamHost Prod Deploy — Summary

Shipped `public/` to DreamHost via rsync.

## Deploy

- Command: `rsync -avz --delete --exclude '.DS_Store' --exclude 'Thumbs.db' public/ jessec1000@cocktail-cartography.com:~/cocktail-cartography.com/`
- (`deploy.sh` wrapper hit an SSH BatchMode edge case; ran the underlying rsync directly — equivalent.)
- Transfer: 34 files, ~27 KB delta (changed set: index.html, recipe.html, assets/*.js).
- Live: https://cocktail-cartography.com/

## Live Verification (SHIP-06)

| Check | Status | Evidence |
|-------|--------|----------|
| `GET /` | 200 | 82,889-byte index.html, new last-modified timestamp `Mon, 20 Apr 2026 14:24:41 GMT`. |
| `GET /recipe.html` | 200 | Fresh version deployed. |
| `GET /assets/cocktails.js` | 200 | Shared module served. |
| Favorites sheet opens on prod | PASS | Chrome MCP confirmed on cocktail-cartography.com — sheet class goes `open`, list renders. |
| Footer a11y color | PASS | `rgb(106,100,88)` = `#6a6458` on prod. |
| Zero `/map/` UI anchors | PASS | `[...document.querySelectorAll('a')].some(a => a.href.includes('/map/'))` → false. |
| File permissions | PASS | `ls -l ~/cocktail-cartography.com/data/*.json` → all `644` (rw-r--r--). |

## SHIP-07 — /map/ URL reachable, UI retired

- `GET https://cocktail-cartography.com/map/` → 200 (static index.html cached from 2026-03-03 still served by DreamHost).
- Zero anchor tags pointing to `/map/` on `public/index.html` or `public/recipe.html`.
- Legitimate About page references at `privacy.html` / `terms.html` pointing to `/map/about.html` preserved (not the clustering exploration — a separate about surface).

## Next

- User: real iOS Safari + Android Chrome smoke on https://cocktail-cartography.com/ before cocktail class 2026-04-25/26.
- User: Lighthouse accessibility audit via Chrome DevTools on `/` and `/recipe.html`.

## Known outstanding

None blocking the deadline. Remaining items in 04-QA-LOG.md "Remaining user-only tests" section are all device-specific validations that cannot be driven from Chrome MCP.
