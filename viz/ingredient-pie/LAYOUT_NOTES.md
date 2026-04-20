# Recipe Page — Parked Layout Spec

Current demo (`recipe-page.html`) is a flat grid of cards used to vet card styling, colors, and the slot-based pie algorithm.

The **final layout** is deferred until card styling is locked. When we ship it:

## Navigation structure

- **Top**: tabs for the two families (Sour · Manhattan), styled like the cladogram tabs in `public/index.html`.
- **Bottom**: toggle between `Recipes` view and `Family tree` (cladogram) view.
- **Side nav**: drinks listed, grouped roughly by the cladogram's spirit-family buckets (GIN/LEMON, GIN/LIME, BOURBON, COGNAC, RUM, TEQUILA, MEZCAL for sours; RYE, GIN+SWEET, GIN+DRY, RUM, SCOTCH, IRISH, OF for stirred).

## Page orientation

- Portrait by default. Single recipe fills most of the viewport; illustration on top, recipe card below.

## Pie slot labels

- Not implemented yet in the demo; final layout will show them around the pie with a family-specific label set:
  - **Sour**: BASE / SOUR / SWEETENER (+ SUB-BASE when present, e.g. Last Word)
  - **Manhattan**: BASE / ANCHOR / ACCENT
  - **Old Fashioned**: BASE / SWEETENER (tiny)
In general, I don't think we're going to have the slot labels visible, but if we tap the background, they'll toggle on or off. The layout will be like shown in the image.


## Current work:
We're going to start on the actual displayed page. 
A few nomenclature notes:
- Change from "sweetener" to "sweet"
- Change from "sour" to "citrus"

The yellow of the text needs to be a little brighter. We need to check the accessibility of the colors, don't have to meet standards, but should flag any that aren't readable.

The page will have tabs at the top to go back and forth between the families (Sour · Manhattan).

When we're looking at the cladogram view, we'll switch to the recipe view by going into an individual recipe, or by clicking a button at the bottom of the page.
When we're in the recipe view, we'll go back to the cladogram with a button at the bottom of the page.

We need an ability to favorite recipes. That will put a star around the recipe on the cladogram view. It will show a star in the upper right corner of the recipe card in the recipe view. We'll want to be able to clear favorites as well, perhaps a tab that comes up from the bottom of the cladogram view that either highlights the favorites, or allows us to clear the favorites (with confirmation). The tab will have a little star icon in it.

This config page should be accessible from the bottom of the cladogram view, and should allow us to configure the display of the recipes even once the site is live.