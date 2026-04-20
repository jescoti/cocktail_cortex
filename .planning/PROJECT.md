# Cocktail Cartography

## What This Is

A public static site at **cocktail-cartography.com** that visualizes cocktail recipes as a **cladogram** (family tree of drinks) with a companion **single-cocktail recipe view** designed for use at the bar. Hosted on DreamHost as a static `public/` directory; Fly.io remains as legacy staging.

The current chapter: ship a finished-enough, robust-enough site for a **cocktail tasting/class the weekend of 2026-04-25/26**. Goal is to finish the work **tonight (2026-04-19)**.

## Core Value

The ONE thing that must work: **a guest at the cocktail class can pick a drink from the cladogram on their phone, tap through to a clean portrait recipe view, read the recipe and method, and optionally favorite it — all without jank.**

Secondary: admin (Jesse) can tune the palette on a tuning machine, export JSON, paste into `palette.js`, and ship.

## Context

- **Deadline:** cocktail class weekend 2026-04-25/26 — hard date.
- **Production host:** DreamHost static hosting. Deploy via `./deploy.sh jessec1000 cocktail-cartography.com` (see `docs/DEPLOYMENT-GUIDE.md` and the memory note for the 2nd-arg gotcha).
- **Existing state:** Tabbed cladogram already live as homepage (Sour · Stirred). `viz/ingredient-pie/` is a staging path with a recipe-page demo to be retired and promoted to `public/`. `public/map/` hosts the clustering exploration (to be unlinked from UI this milestone but left reachable by URL).
- **Authoritative plan:** `viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md` — decisions locked; may receive one last small revision that will land before deploy.
- **Drink set:** 46 cocktails. Cladogram data will drop Paloma to align with the demo's recipe set.

## Requirements

### Validated

- ✓ Tabbed cladogram (Sour · Stirred) with tooltip-pin on leaf tap — existing
- ✓ DreamHost static deploy pipeline via `deploy.sh` + rsync — existing
- ✓ Fly.io staging with Node `server.js` and `/api/palette` endpoint — existing
- ✓ Palette editor demo in `viz/ingredient-pie/` with wedge geometry and pie icons — existing
- ✓ Clustering map at `/map/` — existing (retired from UI this milestone but URL-accessible)

### Active

- [ ] Shared asset modules under `public/assets/` (cocktails, palette, pie, favorites) so both views share one source of truth
- [ ] Portrait single-cocktail recipe view at `public/recipe.html` with prev/next, swipe, tab switch, slot-label overlay, favorite toggle
- [ ] Family view enhancements: favorite-star rings on leaves, bottom nav with Recipes button + Favorites sheet, "See recipe →" CTA in leaf tooltips
- [ ] Admin config page at `public/config.html` with palette editor, feature-detected server save vs JSON export
- [ ] Nomenclature rewrite (display only): sweetener→sweet, sour→citrus
- [ ] Paloma removed from cladogram tree data
- [ ] `viz/ingredient-pie/recipe-page.html` and `demo.html` archived; `server.js` root redirect updated
- [ ] Accessibility & color-contrast audit per Plan §9
- [ ] Device QA at 375 / 414 / 768 / 1280; iOS Safari + Android Chrome smoke
- [ ] Deployed to DreamHost via `./deploy.sh` with site verified live

### Out of Scope

- Search / filter by ingredient on family view — post-class
- Multi-language — not needed for the class
- Social sharing of favorites — nice-to-have, deferred
- Print-optimized recipe view — out
- Seasonal / drink-of-the-day logic — out
- Paloma pie-model rework — parked
- Cross-device favorites sync — localStorage only (explicit plan decision)
- Clustering/map view redesign — retired this cycle; lives at `/map/` but unlinked

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Promote `viz/ingredient-pie/` → `public/` | Ship surface is the static site; staging path is confusing | Pending |
| OF family folded under Stirred tab | Already structured that way in data; no third tab needed | Pending |
| Favorites = localStorage only | No server in prod; scope-contained | Pending |
| `/config` direct-URL only, no UI entry | Admin-only, keeps public UI clean | Pending |
| Drop Paloma to match 46-drink demo | Data alignment over catalog completeness | Pending |
| Palette defaults baked into `palette.js` | DreamHost is static; admin exports JSON and commits | Pending |
| CSS inline per page | Matches existing `public/index.html` convention; no FOUC, one fewer request | Pending |
| `/map/` left at URL, removed from UI | User directive — retire for now, keep reachable | Pending |
| Finish work tonight | Cocktail class 2026-04-25/26; surface-risks-don't-cut-silently | Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-19 after initialization*
