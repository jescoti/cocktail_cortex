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

- `index.html` — The built visualization (recipes JSON is inlined). Open directly in a browser.
- `index-template.html` — The HTML with `RECIPES_PLACEHOLDER` where the JSON goes. Use this as the source of truth for code changes.
- `recipes.json` — 102 canonical cocktail recipes with components, roles, measures, methods, and garnishes.
- `ingredients.xlsx` — Ingredient database with flavor profiles.
- `cocktail_class_brief.md` — The teaching brief for the cocktail class this supports.

### Build

To rebuild `index.html` from the template + JSON:

```python
import json
with open('recipes.json') as f:
    recipes = json.load(f)
with open('index-template.html') as f:
    html = f.read()
html = html.replace('RECIPES_PLACEHOLDER', json.dumps(recipes))
with open('index.html', 'w') as f:
    f.write(html)
```

### Visualization Structure

**Sour Family (radial cladogram, upper semicircle):**
- Center: unlabeled dot
- Ring 1 (80px): Spirit branches — GIN, BOURBON, COGNAC, RUM, AGAVE
- Ring 2 (140px): Citrus sub-splits — GIN splits into LEMON/LIME, AGAVE splits into TEQUILA/MEZCAL. Other spirits have invisible passthrough nodes to keep cocktails aligned.
- Ring 3 (215px): Base cocktails (Gin Sour, Gimlet, Whiskey Sour, Sidecar, Daiquiri, Tommy's Margarita, Mezcal Sour)
- Ring 4 (300px): First variations
- Ring 5 (385px): Deep variations (Aviation, Corpse Reviver #2, Final Ward)

Line colors encode citrus type: yellow = lemon, green = lime.

**Stirred Family (radial cladogram, upper semicircle):**
- Center: unlabeled dot
- Ring 1 (70px): Spirit/vermouth branches — RYE, GIN + SWEET, GIN + DRY, RUM, SCOTCH, IRISH
- Ring 2 (160px): Archetype cocktails (Manhattan, Martinez, Martini, Palmetto, Rob Roy, Tipperary)
- Ring 3 (255px): Variations
- Ring 4 (345px): Deep variations (Boulevardier, Mezcal Negroni)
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

Hover over any cocktail node to see:
- Full recipe with roles and measures
- The specific swap that created this drink from its parent

### Tech

Single-file HTML + inline JS + SVG. No build tools, no dependencies except Google Fonts (Playfair Display, JetBrains Mono, DM Sans). The recipes JSON is inlined in the built version.
