# Cocktail Family Cladogram

## What This Is

An interactive radial cladogram visualizing the structural relationships between classic cocktails. Two family trees — **The Sour Family** and **The Stirred Family** — show how every classic cocktail descends from a common template through specific ingredient swaps.

## Core Concept

Every classic cocktail belongs to one of two families, divided by a structural rule: **tannins and citrus don't share a glass.**

- **The Sour Family**: spirit + citrus + sweet. Shake with ice, strain.
- **The Stirred Family**: spirit + vermouth + seasoning. Stir with ice, strain.

Wine-based modifiers (vermouth, Campari, heavy amari) have tannins that clash with citrus acid. Spirit-based liqueurs (Chartreuse, Cointreau, maraschino, Bénédictine) can cross between both families freely.

## Architecture

### Files

- `index-adjustable.html` — **The canonical source.** Interactive tuning tool with drag-to-position branches, pinch/wheel zoom, and localStorage persistence. Edit layout here; the tuned parameters are then baked into the deployed version as defaults. Recipes JSON is inlined.
- `recipes.json` — 102 canonical cocktail recipes with components, roles, measures, methods, and garnishes. Used as the inlined data in `index-adjustable.html` and `public/index.html`.
- `ingredients.xlsx` — Ingredient database with flavor profiles.
- `cocktail_class_brief.md` — The teaching brief for the cocktail class this supports.
- `archive/` — Superseded iterations (v2/v3/v4, old `index.html` + `index-template.html` + `index-interactive.html`). Kept for reference only; not referenced by deployment.

### Deployed output

The production page is at `public/index.html` (served at https://cocktail-cartography.com). It's a tabbed iPad-friendly version with the Sour/Stirred families as separate tabs, baked-in parameters (no adjustable controls), and a locked frame with pinch-zoom on the tree. When you re-tune layout in `index-adjustable.html`, copy the exported JSON into the `layoutParams` block of both `index-adjustable.html` (for future Reset target) and `public/index.html` (for the deployed defaults).

### Visualization Structure

Both families render as radial cladograms around a center dot. Current tuned ring radii live in `layoutParams.<family>.rings` inside each HTML; they're adjustable in `index-adjustable.html` and baked into `public/index.html`.

**Sour Family** (rings 1→5, center outward):
- Spirit branches — GIN, BOURBON, COGNAC, RUM, TEQUILA, MEZCAL
- Citrus layer — GIN splits into LEMON/LIME; every other spirit has a single-citrus passthrough (LEMON for whiskey/cognac, LIME for rum/agave) that's tied to its spirit's angle, not independently draggable. The citrus ring's radius is clamped to stay inside the cocktail ring.
- Base cocktails — Gin Sour, Gimlet, Whiskey Sour, Sidecar, Daiquiri, Tommy's Margarita, Mezcal Sour
- First variations, then deep variations (Aviation, Corpse Reviver #2, Final Ward, Last Word, Paper Plane)

Line colors encode citrus type: yellow = lemon, green = lime.

**Stirred Family** (rings 1→4):
- Spirit/vermouth branches — RYE, GIN + SWEET, GIN + DRY, RUM, SCOTCH, IRISH
- Archetype cocktails (Manhattan, Martinez, Martini, Palmetto, Rob Roy, Tipperary)
- Variations
- Deep variations (Boulevardier, Mezcal Negroni)
- Old Fashioned branch: dashed lines, lower semicircle, no label on the branch line.

Lines are the family color (green for sour, amber for stirred). Node dots are colored by base spirit.

### Key Design Decisions

1. **Cocktails are organized by lineage, not arbitrary categories.** Each drink descends from a specific parent through a documented swap.
2. **The Negroni descends from the Martinez** (swap maraschino → Campari), not from an "equal parts" template.
3. **The Last Word is the fully articulated sour** — four distinct roles. Simpler sours are subtractions from it.
4. **When you swap to a drier spirit (e.g., rye → gin), you add a sweet accent** to compensate. This is visible in the Martinez needing maraschino where the Manhattan doesn't.
5. **The Old Fashioned is a "degenerate" Manhattan** — vermouth collapsed to sugar. Shown as a dashed branch.
6. **Tommy's Margarita precedes the Margarita** — the Margarita is Tommy's with agave swapped for Cointreau, not the other way around.
7. **Labels are centered on their line segments** with black halo (paint-order: stroke) for readability.
8. **No separate "equal parts" category** — those drinks are either stirred (Negroni, Bijou) or sours (Last Word, Paper Plane) and belong in their respective families.

### Interaction

- **Desktop**: hover a cocktail node to see its recipe + parent-swap; click to pin the tooltip, click outside to unpin. Wheel to zoom within the tree frame.
- **iPad** (deployed): tap to pin recipe, tap outside to unpin. Pinch to zoom, one-finger drag to pan when zoomed, double-tap the tree background to reset fit.
- **Tuning mode** (`index-adjustable.html` only): Branches / Rings / Labels modes let you drag spirit labels, cocktail nodes, citrus rings, and per-node labels. Dragging a spirit branch rotates its whole subtree. Changes persist to localStorage; Export gives the JSON to bake into defaults.

### Tech

Single-file HTML + inline JS + SVG. No build tools, no dependencies except Google Fonts (Playfair Display, JetBrains Mono, DM Sans). The recipes JSON is inlined directly in the file.
