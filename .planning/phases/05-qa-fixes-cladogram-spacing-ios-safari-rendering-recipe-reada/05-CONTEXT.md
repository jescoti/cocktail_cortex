# Phase 5: QA Fixes — Context

**Gathered:** 2026-04-20
**Status:** Ready for planning
**Source:** `viz/ingredient-pie/qa.md` + `SCOPE-NOTES.md` (user-authored QA pass on live site)

<domain>
## Phase Boundary

Post-ship QA cleanup. The site is live at cocktail-cartography.com; this phase fixes user-surfaced visual/interaction bugs and layout issues across desktop, iPad, and iOS Safari. No new features except the per-cocktail commentary block (opportunistic, content-gated).

</domain>

<decisions>
## Implementation Decisions

### Cladogram layout (public/index.html)
- **Branch topology (Tommys → Margarita):** rework to mirror the Sidecar → Champs Élysées branch pattern, with a slight wiggle on the Margarita branch so the base text stays readable. Currently broken.
- **Angular spacing:** the angular gap between every *named* cocktail leaf must be equal, regardless of generation depth. Bees Knees→Fitzgerald == Fitzgerald→Gin Sour == Gin Sour→Aviation == Southside→Gimlet == Sidecar→Champs Élysées. Do not compress deeper generations.
- **Remove palette key:** delete the "gin / whiskey / etc." color key at the bottom of the cladogram. Element is unnecessary.

### Recipe view (public/recipe.html)
- **Subtitle readability:** "spirit + citrus + sweet · shake with ice, strain" line is too small/low-contrast. Bump size and contrast to meet WCAG AA against the dark background.
- **Ingredient/measurement spacing:** reduce horizontal gap between ingredient name and measurement. Recipe block must be horizontally centered under the diagram, dynamically (no fixed width — adapts to longest row).
- **Remove swap hint:** delete the "swap: simple → …" line at the bottom of the recipe view.
- **iOS Safari off-screen recipe:** recipe content is currently rendered beyond the viewable area with no way to pan it in. Must fit within visible viewport on iPhone-size screens (baseline: iPhone SE / 375px up to iPhone 16 Pro Max).
- **iPad layout:** on iPad, prev/next + tree section fall below the fold. Scale the whole view up to use available space and lift the nav band slightly off the bottom edge (floating band, not edge-pinned).
- **Per-cocktail commentary (below recipe):** add a prose block (archetype note, variation attribution, source bar, etc.). **Source:** mine only `public/map/About-COCKTAIL_NERD.md`, `About-CURIOUS.md`, `About-COCKTAIL_DATA_NERD.md`, `About-DATA_NERD.md` (~1343 lines total). If a cocktail has no usable content in these files, omit the section for that cocktail — **do not research, do not write net-new copy**. Commentary is nice-to-have.

### iOS Safari rendering (whole app)
- **Cladogram clipping:** tree renders clipped on the left/right edges inside a larger viewBox on iOS Safari. Reference screenshot: `viz/ingredient-pie/screenshots-issues-mockups/IMG_5718.jpeg`. Fix viewBox/width math so the full tree fits.

### Bottom nav / labels
- **Category labels contrast ("SOUR" under cocktail name, etc.):** gray text on dark bg currently too small + too low-contrast. Bump size and contrast across bottom-nav category labels (and anywhere else this pattern appears).

### Favorites sheet
- **X button hit target:** current close X is too small/hard to tap. Enlarge to ≥ 44×44px touch target.

### Styling rebrand (Recipes + Favorites surfaces)
- Current styling on the Recipes and Favorites surfaces is off-brand. Bring in line with the rest of the site's brand language (see `references/ui-brand.md` + existing `public/index.html` for brand cues — type scale, palette, button language, spacing). Specific deltas to fix are at the planner's discretion; guardrail is consistency with the already-landed parts of the site.

### Family-page star
- Allow starring/unstarring a recipe directly from the family (cladogram) page, not only from the recipe page. Star affordance lives on the leaf tooltip. Uses the same `favorites.js` API (localStorage 'cocktail-favorites-v1') already wired into Phase 3.

### Swipe gestures
- **Delete entirely.** Previous implementation (60px + 2:1 ratio + 800ms) is inconsistent on real devices. Users navigate via buttons only. Remove all swipe handlers and related state; do not leave dead code.

### Claude's Discretion
- Exact font-size/color values for readability bumps (target WCAG AA or better).
- Specific markup structure for commentary block.
- How to shape the iPad scaling — breakpoint vs. viewport-relative, planner's choice.
- Whether to refactor branch-layout math or patch spacing in place.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### QA source
- `viz/ingredient-pie/qa.md` — original QA findings doc (authoritative; every fix traces back here)
- `.planning/phases/05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada/SCOPE-NOTES.md` — commentary scope rule + out-of-scope clarifications
- `viz/ingredient-pie/screenshots-issues-mockups/IMG_5718.jpeg` — iOS Safari cladogram clipping reference

### Commentary source (READ-ONLY; do not modify)
- `public/map/About-COCKTAIL_NERD.md`
- `public/map/About-CURIOUS.md`
- `public/map/About-COCKTAIL_DATA_NERD.md`
- `public/map/About-DATA_NERD.md`

### Shared asset modules (Phase 1 contracts — do not break)
- `public/assets/cocktails.js` — tree + DRINKS data
- `public/assets/palette.js` — BUCKETS/ING/COLOR + loader
- `public/assets/pie.js` — wedge math + renderer
- `public/assets/favorites.js` — localStorage API ('cocktail-favorites-v1')

### Surfaces to edit
- `public/index.html` — cladogram (branch topology, spacing, palette key removal, family-page star)
- `public/recipe.html` — recipe view (readability, spacing, swap-hint removal, iPad layout, iOS viewport, commentary block, swipe removal)
- Bottom nav component — contrast on category labels
- Favorites sheet component — X button hit target, off-brand styling
- Recipes surface — off-brand styling

### Design language
- `@$HOME/.claude/get-shit-done/references/ui-brand.md`
- Existing landed styling in `public/index.html` + Phase 4 commits (`4e013f2`, `242e33d`, `8df2c7f`) — these establish current brand baseline

</canonical_refs>

<specifics>
## Specific Ideas

- **Tommys→Margarita fix:** model after Sidecar→Champs Élysées branch geometry.
- **Angular-spacing invariant:** equal gap between adjacent named leaves — the invariant to encode.
- **iPad band:** "slightly spaced off the bottom of the page" (floating, not flush).
- **Commentary examples from user:** "this is the archetype for the category", "this is a slight variation on the template", "this recipe comes from Death and Co. — variation swaps [X] for [Y]", "this uses the Little Branch NYC version — subs half the maraschino for simple syrup."

</specifics>

<deferred>
## Deferred Ideas

- Per-cocktail commentary for cocktails with no existing About-file prose — shipped without commentary, not queued for later.
- Android Chrome testing — user not on Android; iOS Chrome considered equivalent smoke test.

</deferred>

---

*Phase: 05-qa-fixes-cladogram-spacing-ios-safari-rendering-recipe-reada*
*Context gathered: 2026-04-20 from qa.md + SCOPE-NOTES.md (no discuss-phase needed — user spec is already concrete)*
