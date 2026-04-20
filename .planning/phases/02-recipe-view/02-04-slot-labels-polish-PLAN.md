---
phase: 02-recipe-view
plan: 04
type: execute
wave: 4
depends_on: [02-03]
files_modified:
  - public/recipe.html
autonomous: true
requirements: [RECIPE-05]
tags: [recipe-view, slot-labels, luminance, polish, accessibility]

must_haves:
  truths:
    - "Tapping the illustration background (inside the pie circle, on a slice) toggles a slot-label overlay on/off — default state is off on page load"
    - "Sour drinks show labels BASE / CITRUS / SWEET when the overlay is active (SUB-BASE only if the drink has a br slot, e.g. corpse_reviver_2, last_word, martinez-like stirred drinks)"
    - "Stirred drinks show labels BASE / ANCHOR / ACCENT when the overlay is active (SUB-BASE appears when a stirred drink has a br slot, e.g. old_fashioned variants)"
    - "Old-Fashioned family drinks (old_fashioned, oaxaca_old_fashioned, sazerac) show labels BASE / SWEET — the OF label set"
    - "Each slot label's text color is chosen per-slice from the slice fill luminance: black on light wedges, white on dark wedges"
    - "Toggling a drink (prev/next/swipe/tab) while the overlay is visible preserves the overlay-on state but renders labels for the new drink's slots"
  artifacts:
    - path: "public/recipe.html"
      provides: "Slot-label overlay with per-slice luminance-driven text color, OF-family detection, toggle-on-pie-tap gesture, and any remaining Plan §9 colored-bg text fixes"
      contains:
        - "renderSlotLabels"
        - "luminance"
        - "BASE"
        - "CITRUS"
        - "SWEET"
        - "ANCHOR"
        - "ACCENT"
        - "SUB-BASE"
        - "id=\"slot-labels\""
  key_links:
    - from: "click on #recipe-pie svg area (not a button, not a tab)"
      to: "slotLabelsOn toggle → renderSlotLabels()"
      via: "click listener on #recipe-pie"
      pattern: "recipe-pie.*addEventListener.*click"
    - from: "renderSlotLabels(drink, wedges)"
      to: "#slot-labels innerHTML with absolutely-positioned label spans"
      via: "bearingToPoint from pie.js to place each label at wedge centroid; per-wedge luminance → black/white color"
      pattern: "bearingToPoint|luminance"
---

<objective>
Add the slot-label overlay to `public/recipe.html`: tapping the pie background toggles a layer of role labels on top of the wedges, each label colored black or white based on the wedge fill's luminance so it's readable on any palette. Also apply any Plan §9 colored-bg text fixes that remain unaddressed after plan 02-01's yellow-number bump.

Purpose: This is the "what is this wedge?" teaching affordance. At the bar, a student taps the pie and sees BASE / CITRUS / SWEET overlaid on the actual drink — the only place where the family's structural vocabulary meets a specific cocktail.

Output: mutated `public/recipe.html` with the slot-label overlay, OF-family detection, luminance-based label color, and any final Plan §9 polish.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/phases/01-shared-asset-modules/01-02-SUMMARY.md
@.planning/phases/01-shared-asset-modules/01-03-SUMMARY.md
@.planning/phases/02-recipe-view/02-01-SUMMARY.md
@.planning/phases/02-recipe-view/02-02-SUMMARY.md
@.planning/phases/02-recipe-view/02-03-SUMMARY.md
@public/recipe.html
@public/assets/pie.js
@public/assets/cocktails.js

<interfaces>
<!-- APIs + data needed for this plan. -->

From ./assets/pie.js:
  wedgesFor(drink)        -> [{ slot:'bl'|'br'|'tl'|'tr', ing, ml, role, start, end }, ...]
                              start/end are bearings (degrees, CW positive, 0=12 o'clock)
  bearingToPoint(bearing, r?)   -> [x, y] in the 220×220 SVG coordinate space
  PIE_CX = 110, PIE_CY = 110, PIE_R = 100

From ./assets/palette.js:
  COLOR                   -> live bucket→hex map (e.g. COLOR.gin = '#ccf4ff')
  ING[ingId].bucket       -> bucket key for luminance lookup

From ./assets/cocktails.js:
  RECIPES[id].slots       -> { bl, br, tl, tr }
  familyOf(id)            -> 'sour' | 'stirred'

Old-Fashioned family detection (locked — NO new data field on recipes):
  OF_IDS = ['old_fashioned', 'oaxaca_old_fashioned', 'sazerac']
  Everything else in family 'stirred' uses the stirred label set; everything in 'sour' uses the sour label set.

Slot label map per family (locked per RECIPE-05):
  OF:      bl -> 'BASE',    tr -> 'SWEET'
  sour:    bl -> 'BASE',    br -> 'SUB-BASE', tl -> 'CITRUS', tr -> 'SWEET'
  stirred: bl -> 'BASE',    br -> 'SUB-BASE', tl -> 'ANCHOR', tr -> 'ACCENT'

Luminance formula (sRGB relative luminance, simplified — standard accessibility variant):
  hex -> rgb -> y = 0.2126*r + 0.7152*g + 0.0722*b   // 0..255
  label color = y < 140 ? '#ffffff' : '#111111'
  Threshold 140 tuned to err on the side of black-on-pastel (matches the palette's light defaults on gin/vodka/tequila).
</interfaces>
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Slot-label overlay + luminance + OF detection + remaining §9 polish</name>
  <read_first>
    - public/recipe.html (find renderDrink, the #slot-labels div, and the module script boundary)
    - public/assets/pie.js (bearingToPoint signature + wedgesFor output — you will consume its .start/.end/.slot fields)
    - public/assets/palette.js (COLOR + ING exports — you already import these; confirm bucket lookup pattern)
  </read_first>
  <files>public/recipe.html</files>
  <action>
1. **Add imports** (if not already present) at the top of the module script in public/recipe.html:
   ```js
   import { wedgesFor, bearingToPoint, PIE_CX, PIE_CY, PIE_R } from './assets/pie.js';
   import { COLOR, ING }                                       from './assets/palette.js';
   ```
   (`RECIPES` and `renderPie` are already imported from plan 02-01; do not duplicate.)

2. **Constants + helpers** (module scope, near the other helpers):
   ```js
   const OF_IDS = new Set(['old_fashioned', 'oaxaca_old_fashioned', 'sazerac']);
   const LABELS_SOUR    = { bl:'BASE', br:'SUB-BASE', tl:'CITRUS', tr:'SWEET' };
   const LABELS_STIRRED = { bl:'BASE', br:'SUB-BASE', tl:'ANCHOR', tr:'ACCENT' };
   const LABELS_OF      = { bl:'BASE', br:'SUB-BASE', tl:'BASE',   tr:'SWEET' };

   function slotLabelFor(drinkId, slot) {
     if (OF_IDS.has(drinkId))                 return LABELS_OF[slot]      || '';
     if (familyOf(drinkId) === 'stirred')     return LABELS_STIRRED[slot] || '';
     return LABELS_SOUR[slot] || '';
   }

   function hexLuminance(hex) {
     if (!hex || hex[0] !== '#' || hex.length !== 7) return 128;
     const r = parseInt(hex.slice(1,3), 16);
     const g = parseInt(hex.slice(3,5), 16);
     const b = parseInt(hex.slice(5,7), 16);
     return 0.2126*r + 0.7152*g + 0.0722*b;
   }
   function labelColorForHex(hex) {
     return hexLuminance(hex) < 140 ? '#ffffff' : '#111111';
   }
   ```

3. **State + renderer:**
   ```js
   let slotLabelsOn = false;

   function renderSlotLabels(drink) {
     const box = document.getElementById('slot-labels');
     box.innerHTML = '';
     if (!slotLabelsOn) { box.style.opacity = '0'; return; }
     box.style.opacity = '1';

     // #slot-labels is position:absolute over the 220×220 pie-wrap. We render each label as a
     // positioned <span> at the wedge centroid (mid-bearing, r = PIE_R * 0.6).
     const wedges = wedgesFor(drink);
     const seen = new Set(); // only one label per slot (tr can have multiple wedges)
     for (const w of wedges) {
       if (seen.has(w.slot)) continue;
       seen.add(w.slot);
       const text = slotLabelFor(drink.id, w.slot);
       if (!text) continue;
       // For TR slots with multiple items, the wedges collectively span (start..end of last item) —
       // but because we label only the FIRST wedge we encounter in wedgesFor's emission order,
       // and TR items are emitted CW from the anchor, the first TR wedge's start..end is the
       // first sub-span. Good enough for readability; the label lands over that sub-wedge.
       const midBearing = (w.start + w.end) / 2;
       const [x, y] = bearingToPoint(midBearing, PIE_R * 0.6);

       const bucket = ING[w.ing]?.bucket || 'misc';
       const hex = COLOR[bucket] || '#888888';

       const el = document.createElement('span');
       el.className = 'slot-label';
       el.textContent = text;
       el.style.color = labelColorForHex(hex);
       // Position as % of the 220px box (matches the pie-wrap geometry 1:1):
       el.style.left = (x / 220 * 100).toFixed(2) + '%';
       el.style.top  = (y / 220 * 100).toFixed(2) + '%';
       box.appendChild(el);
     }
   }
   ```

4. **CSS for `.slot-label` and the overlay box** (add to the existing inline `<style>`):
   ```css
   #slot-labels {
     position: absolute; inset: 0; pointer-events: none;
     opacity: 0; transition: opacity 0.15s;
   }
   #slot-labels .slot-label {
     position: absolute;
     transform: translate(-50%, -50%);
     font-family: var(--mono);
     font-size: 0.62rem;
     letter-spacing: 0.16em;
     font-weight: 500;
     text-shadow: 0 1px 2px rgba(0,0,0,0.35);   /* subtle edge to survive near-threshold wedges */
     white-space: nowrap;
     user-select: none;
   }
   /* Make sure the pie-wrap is a positioning context so the overlay box overlays correctly */
   .pie-wrap { position: relative; }
   ```
   (The `position: relative` on `.pie-wrap` may already be implied — apply it explicitly so `#slot-labels` with `inset:0` fills it.)

5. **Wire the tap-toggle:** attach a click listener to `#recipe-pie`. Only toggle when the click target is the pie SVG / its children (NOT a button). Since `#slot-labels` has `pointer-events:none`, it will never intercept.

   ```js
   document.getElementById('recipe-pie').addEventListener('click', (e) => {
     // Guard: if click bubbled up from something interactive inside, do nothing.
     if (e.target.closest('button, a, .tab-btn, .fav-btn')) return;
     slotLabelsOn = !slotLabelsOn;
     renderSlotLabels(RECIPES[currentId]);
   });
   ```
   **Interaction with plan 02-03's swipe:** plan 02-03 listens on `#recipe-root` for pointerdown/pointerup with a 60px threshold. A tap (|dx|<60) is naturally ignored by the swipe logic and the click fires normally. A swipe (|dx|≥60) triggers navigation. The combination should work with no preventDefault calls.

6. **Hook into renderDrink:** at the END of the existing `renderDrink(id)` function (the one defined in plan 02-02), add one line:
   ```js
   renderSlotLabels(drink);   // respects slotLabelsOn flag; cleans up if off
   ```
   This makes prev/next/swipe/tab navigation preserve the overlay-on state across drinks.

7. **Plan §9 remaining polish** (the yellow-number bump already landed in plan 02-01 as `#e6d670` on `--ml-num`; the slot-label luminance picker is the other §9 requirement). Two tiny adjustments to close out §9:

   a. **Site-footer color bump**: if `public/recipe.html` has any footer-style text (it probably does not — if so, use `color: #6a6458`). If no footer, skip silently.

   b. **Colored-bg text on slice tooltips**: n/a in this view (tooltips are the family view's concern, plan 03-01). Skip.

8. **DO NOT** modify the swipe logic from plan 02-03. DO NOT change navigation behavior. DO NOT wire labels from anywhere other than the single `renderSlotLabels(drink)` call at the end of `renderDrink`.
  </action>
  <verify>
    <automated>
bash -c '
set -e
F=public/recipe.html
grep -q "function renderSlotLabels" "$F" || { echo "missing renderSlotLabels"; exit 1; }
grep -q "function labelColorForHex" "$F" || { echo "missing labelColorForHex"; exit 1; }
grep -q "function hexLuminance"     "$F" || { echo "missing hexLuminance"; exit 1; }
grep -q "OF_IDS"                    "$F" || { echo "missing OF_IDS set"; exit 1; }
grep -q "LABELS_SOUR"               "$F" || { echo "missing LABELS_SOUR"; exit 1; }
grep -q "LABELS_STIRRED"            "$F" || { echo "missing LABELS_STIRRED"; exit 1; }
grep -q "LABELS_OF"                 "$F" || { echo "missing LABELS_OF"; exit 1; }
grep -q "bearingToPoint"            "$F" || { echo "missing bearingToPoint import/usage"; exit 1; }
grep -q "SUB-BASE"                  "$F" || { echo "missing SUB-BASE label"; exit 1; }
grep -q "ANCHOR"                    "$F" || { echo "missing ANCHOR label"; exit 1; }
grep -q "ACCENT"                    "$F" || { echo "missing ACCENT label"; exit 1; }
grep -q "recipe-pie.*addEventListener" "$F" || grep -Pzq "(?s)recipe-pie.\)\.addEventListener\(.click" "$F" || { echo "missing click listener on #recipe-pie"; exit 1; }
grep -q "slotLabelsOn"              "$F" || { echo "missing slotLabelsOn state"; exit 1; }
# OF detection MUST include all three drinks:
for id in old_fashioned oaxaca_old_fashioned sazerac; do
  grep -q "$id" "$F" || { echo "OF set missing $id"; exit 1; }
done
# Label text-shadow and position CSS:
grep -q "slot-label" "$F" || { echo "missing .slot-label CSS"; exit 1; }
echo OK
'
    </automated>
  </verify>
  <done>
    - `renderSlotLabels(drink)` is defined, uses `wedgesFor` + `bearingToPoint`, and is called at the end of `renderDrink`.
    - OF_IDS covers the three stirred-family OF drinks.
    - Labels pick color per wedge via luminance (black on #FFE347 lemon, white on #7a383c sweet vermouth).
    - Tap on pie toggles overlay; overlay state survives navigation.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 2: Human verify slot-label overlay, luminance, OF-family, interaction with swipe</name>
  <what-built>
    Slot-label overlay with luminance-based text color, OF-family detection, and tap-to-toggle.
  </what-built>
  <how-to-verify>
    `python3 -m http.server 8000` if not already running.

    1. Visit /public/recipe.html?id=gin_sour&family=sour — overlay starts OFF. Tap the pie — labels appear: BASE (bottom wedge), CITRUS (top-left), SWEET (top-right). Colors should be readable: on the lemon-yellow citrus wedge, the CITRUS label should be near-black; on a darker wedge (e.g. sweet vermouth red if any), white.
    2. Swipe left to advance — NEXT drink renders with labels still on.
    3. Tap the pie again — labels disappear.
    4. Visit /public/recipe.html?id=last_word&family=sour — this has a br slot. Tap pie: labels should include SUB-BASE on the green_chartreuse wedge.
    5. Visit /public/recipe.html?id=negroni&family=stirred — tap pie: BASE / ANCHOR / ACCENT (NOT BASE / CITRUS / SWEET).
    6. Visit /public/recipe.html?id=old_fashioned&family=stirred — tap pie: labels should be BASE / SWEET (the OF set), NOT BASE / ANCHOR / ACCENT.
    7. Visit /public/recipe.html?id=sazerac&family=stirred — OF set as well.
    8. With labels ON, short-tap the ★ top-right — favorite toggles and labels stay on. Short-tap a tab — navigates, labels stay on.
    9. With labels ON, swipe-left (60px+) — navigates, labels stay on.
    10. Verify luminance by visual check on a drink with both light and dark wedges (e.g. `aviation` — gin light-blue, lemon yellow, crème de violette pink, maraschino pink): each label should be clearly readable against its underlying wedge.
  </how-to-verify>
  <resume-signal>Type "approved" if all ten behaviors work, or paste the failing step(s).</resume-signal>
</task>

</tasks>

<verification>
- Overlay toggles correctly, preserves state across navigation.
- Sour / stirred / OF label sets correct.
- Per-slice luminance picks black or white sensibly.
- Tap-to-toggle coexists with plan 02-03's swipe (tap < 60px falls through to click; swipe ≥ 60px wins).
</verification>

<success_criteria>
- RECIPE-05 (slot-label overlay with family-specific labels + per-slice luminance color) observably passes.
- All eight RECIPE requirements are now implemented.
- Phase 2 is feature-complete; Phase 4's QA matrix will cover the rest (accessibility audit, test matrix, deploy).
</success_criteria>

<output>
After completion, create `.planning/phases/02-recipe-view/02-04-SUMMARY.md`.
</output>
