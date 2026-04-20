# Handoff — Opinionated Recipe Pie Design (2026-04-19)

Context window is near full. This doc captures everything needed to resume work without re-deriving the model.

## Where we are

Working on a **new recipe page** for Cocktail Cartography that renders each drink as an opinionated schematic pie chart. The pie has fixed, semantically meaningful slots (not proportional pie slices). Goal: a reader sees the silhouette and instantly reads "sour" vs "stirred" vs "Old Fashioned."

Demo lives at `viz/ingredient-pie/recipe-page.html`. 19 reference drinks cover the judgment-call cases.

The companion palette tool is `viz/ingredient-pie/demo.html` (unchanged; its localStorage key `cocktail-palette-v1` is shared with the recipe page).

## Current slot model (locked)

Base is at the **bottom**. Layout:

```
        12
     ╭───┴───╮
  TL │       │ TR        TL = sour  (sour family) / anchor (Manhattan family)
  9 ─┤       ├─ 3        TR = sweetener / accent    (array allowed — splits proportional)
  BL │       │ BR        BL = base
     ╰───┬───╯           BR = sub-base / replacement (chartreuse, Lillet, cognac)
        6                       OR base overflow when base > 1 unit and no sub-base
```

### Sweep rules (compass bearings, 0° = 12 o'clock, CW positive)

- **BL (base)**: anchor 270° (9 o'clock), sweep CCW → wedge `[270 - span, 270]`.
  Max span = 180° (fills BL + BR) when no BR is declared; else max 90° (BL only).
- **BR (sub-base)**: anchor 90° (3 o'clock), sweep CW → wedge `[90, 90 + span]`. Max 90°.
- **TL (sour/anchor)**: anchor 270°, sweep CW → wedge `[270, 270 + span]`. Max 90°.
- **TR (sweetener/accent)**: anchor 90°, sweep CCW → wedge `[90 - span, 90]`. Max 90°.
  - **Special**: if TL is absent and TR has content, center TR at 12 o'clock → wedge `[-span/2, +span/2]`. This produces the "balanced wedge on top" for Old Fashioned and Sazerac.
  - TR items can be an array; they split proportionally by ml within the 90° cap.

### Unit volume

Default `unit_ml = 22.5` (= 3/4 oz, "1 part"). Recipes can override with `unit_ml: 30` for Manhattan-family drinks that think in ounces. Used everywhere as `span = (ml / unit_ml) * 90°`.

### Family signatures

- **Sour**: `BL + TL + TR`, BR empty (or sub-base). Base spans 180° if ≥ 2 units.
- **Stirred / Manhattan**: `BL + TL` mandatory; TR often holds a bitter/fruit accent; BR optional (sub-base like cognac in Vieux Carré). Negroni signature = empty BR.
- **Old Fashioned**: full bottom half + small centered wedge at top.
- **Equal parts** (Last Word, CR#2, Paper Plane): all 4 quadrants full, each 1 unit.

## Judgment calls baked into the data

Each drink with a non-obvious mapping has a `note:` field shown in the card. Notable:

- **Aviation**: violette (7.5ml) + maraschino (15ml) share the TR sweetener slot proportionally. Gin fills the full bottom half.
- **White Lady**: cointreau is a sweetener → TR (not BL). Gin at 45ml fills full bottom half.
- **Vieux Carré**: rye BL, cognac BR (co-base), sweet vermouth TL (anchor), bénédictine TR (tiny accent).
- **Boulevardier**: bourbon 1.5 units → BL fills + overflow covers the 6-o'clock-adjacent half of BR. 3-o'clock-adjacent half of BR stays empty.
- **Paper Plane**: Aperol BR, Amaro Nonino TR. Both live in the `amaro` color bucket and intentionally read as a family.

## Role labels (family-specific)

Sour family: `BASE / SUB-BASE / SOUR / SWEETENER`
Manhattan family: `BASE / SUB-BASE / ANCHOR / ACCENT`
Old Fashioned: `BASE / SWEETENER`

Data format per slot: `{ ing, ml, role: 'Anchor' }`. The `role` string is upper-cased for the recipe card row.

## Externals and garnish

- **Externals** (icons below the pie, unlabeled): bitters (triangle, color-coded by brand), absinthe (green dot), egg white (egg-shaped oval, cream), sparkling (dashed circle).
- **Roles**: `'Seasoning'` for bitters; `'Extra'` for egg white and absinthe rinse. Per user's feedback: egg white is not "seasoning" — calling it *Extra*.
- **Garnish**: symbol (cherry, twist in lemon/orange/lime, olive, salt-rim, mint) + label text. Renders in the same icon row and as its own recipe row.

## Palette editor (reincorporated)

Collapsed `<details>` drawer in the header. Shows a legend of color chips. Click → popover with curated + custom color. Auto-saves to `localStorage` key `cocktail-palette-v1`. "Link palette.json to repo" button opens `showSaveFilePicker` for auto-save to disk (same as `demo.html`).

Palette changes are picked up live — pie slices and extra icons update immediately via `data-bucket` refresh.

## Parked for later — `LAYOUT_NOTES.md`

See `viz/ingredient-pie/LAYOUT_NOTES.md` for the future-layout spec. Short version:

- **Top**: tabs for Sour family vs Manhattan family (mirrors cladogram tabs in `public/index.html`).
- **Top nav buttons**: move between recipes within a family.
- **Bottom toggle**: switch between Recipes view and Family Tree (cladogram) view.
- **Side nav**: drinks grouped like the cladogram (GIN/LEMON, GIN/LIME, BOURBON, RUM, etc.).
- **Portrait orientation** per recipe.
- **Slot labels on the pie** (family-specific label sets) — currently NOT rendered.

## Files

```
viz/ingredient-pie/
├── demo.html                    ← palette tuning tool (pre-existing)
├── recipe-page.html             ← THIS demo (grid of cards)
├── LAYOUT_NOTES.md              ← parked final-layout spec
└── HANDOFF-2026-04-19.md        ← this file
```

Run via any static server: `python3 -m http.server 8765` from the repo root, then open `http://localhost:8765/viz/ingredient-pie/recipe-page.html`.

## Known open items when you resume

1. **Top gap asymmetry** when TL is full and TR is partial (e.g. Martinez maraschino): gap appears on the 12-o'clock side of TR rather than symmetric. Current behavior is acceptable per user — "in the middle" is primarily about avoiding pac-man shapes, not perfect centering. Revisit if user flags it.
2. **Base overflow + partial BR** (Boulevardier): the empty 3-o'clock-adjacent half of BR is currently uncolored; visually reads as a bite out of the right side. Open question whether to tighten the wedge.
3. **Slot labels on the pie**: deferred. Will need family-specific label sets when the final layout ships.
4. **Tabbed nav + side nav**: deferred, see `LAYOUT_NOTES.md`.
5. **Reduce judgment-call notes on hover**: notes currently appear under each card. Future page may surface them only in a "deep dive" view.

## New notes (2026-04-19, follow-up)

- **Sweet vs dry vermouth must be different colors.** They're currently sharing a bucket; they're not even close to the same in real life. Split them into separate palette entries. See `temp_palette.json` for the intended colors.
- **Center the base when it doesn't fill the bottom.** Instead of anchoring BL at 9 o'clock and sweeping CCW, center the base wedge around 6 o'clock. Examples:
  - Boulevardier (1.5 units = 135° span): 22.5° gap on each side of the bottom half (left and right edges of the base wedge sit 22.5° in from 9 o'clock and 3 o'clock).
  - Negroni (1 unit = 90° span): 45° gap on each side (base spans from ~7:30 to ~4:30).
  - Means BL is no longer "anchor 270° sweep CCW" — it's "centered at 180° (6 o'clock), sweep ±span/2".
- **Cherry garnish color = cherry liqueur color.** The cherry symbol in the garnish row should pull from the same palette bucket as maraschino/cherry-heering, not a generic red.
- **Simplify palette linking — kill the file-link feature.** The `showSaveFilePicker` "Link palette.json to repo" flow is causing the color-selection popup to close every ~10s (some focus/permission re-prompt loop). Remove it. Replace with two plain buttons:
  - **Download palette** — triggers a browser download of the current palette JSON. User tells Claude where the file landed.
  - **Copy palette** — copies the current palette JSON to clipboard via `navigator.clipboard.writeText`.
  Apply the same simplification in both `demo.html` and `recipe-page.html`.

## Status as of 2026-04-19 EOD

Implemented in this branch (uncommitted on `main`, files under `viz/ingredient-pie/`):

- All 47 cladogram drinks are now in `recipe-page.html` (sour family + stirred family + OF family, in cladogram order).
- New ingredients added: `irish_whiskey`, `tequila_reposado`.
- Vermouth split: `dry_vermouth` / `lillet_blanc` / `cocchi_americano` → new `vermouth_dry` bucket; `sweet_vermouth` / `punt_e_mes` stay in `fortified` (relabeled "Sweet vermouth / red", default `#7a383c`).
- Bucket defaults updated to match `temp_palette.json` (the user's hand-tuned palette).
- Geometry: when no BR declared, BL centers at 6 o'clock with `±span/2` (Negroni gets 45° side gaps; Boulevardier 22.5°).
- Cherry / lemon-twist / orange-twist / lime-twist / grapefruit-twist garnish icons now pull live colors from their palette buckets (cherry = `fruit_liqueur`).
- Palette toolbar simplified: `Download palette` + `Copy palette` (FSAPI/IDB code stripped from both `recipe-page.html` and `demo.html`).

## Status as of 2026-04-19 round-3 resume (IMPLEMENTED)

All items below 1–6, 8–14 are now in the code. Only item 7 (citrus volume audit) remains open — flagged for a conversational research pass.

Done in this session:
- Items 1–3 (geometry): `wedgesFor()` rewritten. TL/TR anchor at 12, sweep toward equator. Solo small (<45°) wedges center within their quadrant (reconciliation chosen autonomously per handoff's suggested default). 50/50 Martini supported via raised 180° cap when TL absent.
- Items 4–6 (slot mapping): Monte Carlo bénédictine moved to TR accent; Tipperary restructured to Irish/sweet-vermouth/green-chartreuse Negroni-style; Alaska yellow chartreuse moved to TR accent.
- Item 8 (recipe overrides): Last Word → 30ml each, sweetener split 15ml maraschino + 15ml simple; Corpse Reviver #2 → 30ml each with Cocchi Americano.
- Item 9: global 22.5 → 23 swap on all slot ml values.
- Items 10–11 (palette splits): `angostura_bitters`, `peychauds_bitters`, `orange_bitters`, `absinthe` now have their own buckets with defaults and curated palettes. Peychaud's icon flipped to upside-down triangle. Absinthe icon pulls live color.
- Item 12 (sticky palette): `.palette-bar` pulled out of `<header>` and given `position:sticky; top:0; z-index:50;` — stays visible while scrolling.
- Item 13 (column regrouping): "Everything Else" split into `Vermouth / fortified`, `Liqueurs`, `Modifiers`, `Bitters & extras`.
- Item 14 (amaro overrides): `amaro_nonino` bucket changed to `fortified`; Aperol/Campari/Averna stay in `amaro`. Per-ingredient rather than per-drink override.
- Demo.html bucket list synced (bitters/absinthe/amaro_nonino) so localStorage stays compatible.

OPEN — needs user conversation before coding:
- **Item 7 — citrus volume audit.** Left all 22.5→23 rounds in place; have NOT restructured any sour-family ratios. User flagged this as the biggest open item and wants to discuss sources. Pending input.
- Geometry reconciliation in item 2 was applied autonomously using the handoff's suggested default (solo wedge AND span < 45° → center in quadrant; else anchor at 12). Confirm this is the right heuristic, or adjust the threshold.
- The slot-mapping question "are there OTHER drinks where herbal/chartreuse is in a base or anchor slot it shouldn't be" — not yet reviewed. Worth a pass after rendering.

## Prior round-3 open items (IMPLEMENTED ABOVE — kept for reference)

User reviewed the rendered cards and dictated a fresh batch of changes. **Implement these in order** when resuming.

### Geometry changes

1. **Top quadrants anchor at 12 o'clock, not 9/3.** Currently TL anchors at 9 o'clock and sweeps CW up to 12 (gap appears near 12 when partial). New rule: TL anchors at 12 and sweeps CCW down toward 9 — gaps end up at the 9/3 sides (the equator), not the top. Same for TR: anchor at 12, sweep CW down toward 3.
   - When TL or TR is full at 90°, the wedge is identical to today.
   - Affects visible behavior in: Monte Carlo (after the slot-mapping fix below), Perfect Manhattan, Greenpoint, Vancouver, Bobby Burns, Brooklyn, Tuxedo, Vieux Carré, Paper Plane (the small accents in TR), and any drink with a partial top wedge.
   - The two top wedges don't need to be mirror-symmetric with each other in volume — they just both originate at 12.

2. **Single ingredient that doesn't fill its quadrant should float in the middle of that quadrant.** In addition to (or instead of?) item 1: when there's exactly ONE ingredient in TR (or TL) and it's smaller than 90°, center it within its quadrant — equal blank space on either side. Example: Maraschino in Martinez (7.5ml in TR) should sit in the middle of the upper-right quadrant, not flush against the top or the side.
   - **Reconciliation needed:** items 1 and 2 may conflict. Best read of intent: items in TL/TR anchor at 12 by default (item 1), but a SOLO small accent like Martinez maraschino floats in the middle of its quadrant (item 2). Probably implement as: if the wedge is the only one in its quadrant AND span < ~45°, center within quadrant; otherwise anchor at 12.
   - Ask the user to confirm reconciliation before coding.

3. **50/50 Martini exception.** Dry vermouth 45ml (1.5 units) should center at 12 o'clock and occupy the full 135° span (mirror of the centered base at the bottom). Implementation: model the drink with no TL, dry vermouth in TR alone, raise the TR-no-TL cap from 90° to 180° so it can grow into the full top half. Won't affect OF / Sazerac (their TR wedges are tiny and fit comfortably).

### Slot-mapping corrections

4. **Monte Carlo:** Bénédictine is an ACCENT, not an Anchor. Move from TL to TR. With no TL, it becomes structurally like an Old Fashioned (centered TR wedge at top). Bénédictine is consistently TR/Accent across drinks — no drink uses it as TL/Anchor.

5. **Tipperary:** Green chartreuse is NEVER a base — there's nothing basic about chartreuse. Re-map to Negroni-style structure:
   - BL: Irish whiskey 30 (centered at bottom, ~90° wedge with 45° side gaps)
   - TL: sweet vermouth 30 (Anchor, fills its full quadrant)
   - TR: green chartreuse 30 (Accent, fills its full quadrant)
   - Drop the BR slot entirely.

6. **Alaska:** Yellow chartreuse is an ACCENT, not an Anchor. Move from TL to TR with no TL → centered at 12, like Old Fashioned. (Martini and Tuxedo keep dry vermouth in TL — those are real anchors.)

### Recipe / canonical-volume research (BIGGEST OPEN ITEM)

7. **Audit canonical citrus volumes for every sour-family drink.** User flagged that many drinks currently use 22.5ml citrus, but suspects this isn't right — and it bothers him that two different drinks rendered the same size aren't actually the same volume. For each sour-family drink, research:
   - Is the citrus actually 22.5ml (3/4 oz) or 30ml (1 oz)?
   - What's the canonical sweetener volume?
   - What's the canonical ratio (2:1, 2:3/4:3/4, equal parts, etc.)?

   Drinks to verify: Gin Sour, Bee's Knees, Fitzgerald, White Lady, Aviation, Corpse Reviver #2, Army & Navy, Gimlet, Southside, Last Word, Whiskey Sour, Gold Rush, Final Ward, Paper Plane, Sidecar, Champs-Élysées, Daiquiri, Tommy's Margarita, Margarita, Paloma, Mezcal Sour, Naked & Famous, Division Bell.

   Use authoritative sources: Death & Co Cocktail Codex, Liquid Intelligence (Arnold), PDT Cocktail Book, Cocktail Codex (Day/Fauchald), Imbibe magazine, Difford's Guide.

8. **Specific recipe overrides the user has dictated** (independent of canonical research):
   - **Last Word** → 30ml each of all four ingredients (gin, green chartreuse, lime, sweetener). Sweetener is split: half maraschino (15ml) + half simple syrup (15ml). User's preferred non-canonical version.
   - **Corpse Reviver #2** → 30ml (1 oz) each of all four ingredients. Substitute **Cocchi Americano for Lillet Blanc** (this is the Death & Co version, "much better" per user).

9. **Round 22.5ml → 23ml.** Where the canonical recipe truly is 3/4 oz, render as `23 ml` everywhere (display + stored value). User finds 22.5 visually messy. **Caveat:** only round if 3/4 oz IS the correct volume — if research shows 30ml is canonical, use 30ml without rounding.

### Palette / visual

10. **Each bitters type gets its own palette bucket.** Currently all bitters share `bitters` color. Split into:
    - `angostura_bitters`
    - `peychauds_bitters`
    - `orange_bitters`
    Each editable in the palette popover. Bonus: Peychaud's icon could be an upside-down triangle (visual differentiator from Angostura's right-side-up triangle).

11. **Absinthe gets its own palette bucket.** Currently `.icon-absinthe` hardcodes `#b8d94e` in CSS. Add `absinthe` bucket; default to something brighter / more vivid (suggest `#C8FF50` or similar bright lime). Editable in the palette.

12. **Floating palette editor.** Make the palette `<details>` drawer `position: sticky` (or `fixed`) at the top of the page so it stays visible while scrolling down to Bobby Burns / Tipperary at the bottom. Currently the user has to scroll back up to tune a color while looking at a card.

13. **More columns / shorter palette.** Split the "Everything Else" group into 2–3 subgroups so the legend isn't one tall column. Possible groupings:
    - "Vermouth / fortified" (sweet, dry)
    - "Liqueurs" (orange, fruit, floral, herbal)
    - "Modifiers" (amaro, sweetener, dairy)
    - "Bitters & extras" (angostura, peychauds, orange bitters, absinthe, misc)

14. **Per-drink amaro color override (case-by-case).** The amaro bucket is too coarse — Aperol IS bitter and belongs with Campari, but Amaro Nonino is sweet-syrupy and reads more like sweet vermouth. Cynar is bitter again. The user wants per-drink, per-ingredient color overrides for amari. Implementation options:
    - Per-ingredient bucket override (e.g. `amaro_nonino` lives in `fortified` bucket while `aperol` and `campari` stay in `amaro`).
    - Per-drink slot override (rare, but flexible).
    The simpler path is per-ingredient. Concrete reassignments:
    - `amaro_nonino` → bucket `fortified` (sweet vermouth red — matches its sweet, syrupy character)
    - `aperol` → stays in `amaro` (it's still bitter despite being mild)
    - `campari` → stays in `amaro`
    - `averna` → stays in `amaro` (or maybe a new "dark amaro" bucket — research)
    - Future: if we add Cynar, it goes to `amaro` (or "dark amaro" bucket).

### Question to ask the user when resuming

- After items 4–6 are done, are there OTHER drinks where a slot mapping needs revisiting (e.g. anywhere else that herbal/chartreuse-family is currently in a base or anchor slot it shouldn't be)?
- Confirm the geometry reconciliation in item 2 (anchor at 12 vs. center in quadrant for solo small wedges).

## How to continue

When ready, resume with: *"I've read the handoff; start with the geometry changes (items 1–3) and slot-mapping corrections (4–6), then we'll talk about the citrus volume research."* The data and geometry are mid-revision — DO NOT skip ahead to the visual/palette polish (items 10–14) without doing 1–9 first; the recipe changes affect what the cards show.
