---
phase: 04-cleanup-qa-deploy
plan: 02
type: execute
wave: 1
depends_on: []
files_modified:
  - public/index.html
autonomous: true
requirements: [SHIP-03, SHIP-07]
tags: [accessibility, color-contrast, cleanup]

must_haves:
  truths:
    - ".site-footer base text color in public/index.html is #6a6458 (lifted from #4a4640 per Plan §9)"
    - ".tt-ml numeric color in public/index.html is #e6d670 (lifted from #d4c45a per Plan §9)"
    - "public/index.html has zero anchor tags pointing at /map/ or /map/about.html"
    - "The luminance-based slot-label picker (hexLuminance + labelColorForHex) remains present and in use in public/recipe.html (verify-only per PATTERNS §4)"
    - "public/recipe.html --ml-num CSS custom property remains #e6d670 (verify-only, already done in Phase 2)"
  artifacts:
    - path: "public/index.html"
      provides: "Family view with §9 a11y color bumps applied and /map/ UI links stripped"
      contains: "color: #6a6458"
    - path: "public/recipe.html"
      provides: "Recipe view with existing luminance picker intact (verify-only)"
      contains: "labelColorForHex"
  key_links:
    - from: "public/index.html:50 .site-footer"
      to: "#6a6458"
      via: "inline CSS color literal"
      pattern: "\\.site-footer \\{[^}]*color: #6a6458"
    - from: "public/index.html:67 .tt-ml"
      to: "#e6d670"
      via: "inline CSS color literal"
      pattern: "\\.tt-ml[^}]*color: #e6d670"
---

<objective>
Apply the two remaining Plan §9 color bumps in `public/index.html` (footer fg + ml numeric), strip `/map/` UI anchor tags from the family view footer per D-15/D-16, and verify (do NOT re-implement) the luminance-based slot-label picker already live in `public/recipe.html:344-353` per PATTERNS §4 / D-05.

Purpose: Bring `public/index.html` up to the same contrast floor as `public/recipe.html` (which was bumped during Phase 2), complete the UI retirement of `/map/` while keeping the URL reachable, and confirm the per-slice label contrast requirement (RECIPE-05 / D-05) is met by existing code.

Output: `public/index.html` with three single-value CSS literal edits and two anchor tags removed from the footer div; zero changes to recipe.html or pie.js.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/04-cleanup-qa-deploy/04-CONTEXT.md
@.planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md
@public/index.html
@public/recipe.html
</context>

<tasks>

<task type="auto">
  <name>Task 1: Bump .site-footer base text color from #4a4640 to #6a6458 (SHIP-03, D-05, Plan §9 row "site-footer")</name>
  <files>public/index.html</files>
  <read_first>
    - public/index.html lines 45-75 (the .site-footer + .tooltip .tt-ml CSS blocks)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §2a (exact current value + target + why only the .site-footer { color: … } line changes — the .site-footer a is already at #6a6458)
    - viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md §9 (row `#0a0a0a` / `#4a4640` → bump to `#6a6458`)
  </read_first>
  <action>
    In `public/index.html`, inside the `.site-footer { … }` CSS rule (around line 49-52 per PATTERNS §2a), change `color: #4a4640` to `color: #6a6458`.
    The target block is the rule whose selector is exactly `.site-footer` (NOT `.site-footer a`). The `.site-footer a` rule on the following line is already `#6a6458` and must NOT be edited.
    This is a single literal swap: `#4a4640` → `#6a6458`. No other edits to the file.
    Do NOT:
    - Touch the `#4a4640` value anywhere it appears outside the `.site-footer` rule (grep first to confirm scope — if it appears elsewhere, handle that occurrence separately only if it is the site-footer pattern; otherwise leave).
    - Restructure the file to use CSS custom properties. PATTERNS §Shared Patterns notes index.html uses inline literals as convention; keep it.
  </action>
  <verify>
    <automated>grep -qE "\\.site-footer \\{[^}]*color: #6a6458" public/index.html &amp;&amp; [ "$(grep -c 'color: #4a4640' public/index.html)" = "0" ]</automated>
  </verify>
  <acceptance_criteria>
    - `grep -cE "\.site-footer \{[^}]*color: #6a6458" public/index.html` returns at least `1` (multiline-safe: rg-style or pattern matched within the rule).
    - `grep -c "color: #4a4640" public/index.html` returns `0`.
    - `grep -c "color: #6a6458" public/index.html` returns at least `2` (the .site-footer rule + the pre-existing .site-footer a rule).
  </acceptance_criteria>
  <done>.site-footer base text color is #6a6458; no stale #4a4640 remains anywhere in the file.</done>
</task>

<task type="auto">
  <name>Task 2: Bump .tt-ml numeric color from #d4c45a to #e6d670 AND strip /map/ UI anchor tags from site-footer (SHIP-03 + SHIP-07, D-05 + D-15/D-16)</name>
  <files>public/index.html</files>
  <read_first>
    - public/index.html lines 65-75 (.tt-ml rule)
    - public/index.html lines 365-375 (site-footer div with /map/ anchors per PATTERNS §2c — around line 367-369)
    - public/index.html lines 390-470 (the LEMON D3 fill constants — PATTERNS §Shared Patterns explicitly forbids touching these)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §2b and §2c (exact current/target values; note about D3 LEMON fills NOT to bump)
    - viz/ingredient-pie/PLAN-recipe-view-2026-04-19.md §9 (row "ml numeric" → bump to `#e6d670`)
  </read_first>
  <action>
    TWO edits to `public/index.html` in this task:

    Edit A (SHIP-03, ml numeric bump):
    In the `.tooltip .tt-ml { … }` rule (around line 67 per PATTERNS §2b), change `color: #d4c45a` to `color: #e6d670`.
    CRITICAL scope guard: `#d4c45a` also appears in the file at around lines 393 (`const LEMON = '#d4c45a';`) and 468 (`return '#d4c45a'` for fruit_liqueur base). These are D3 tree-node fill colors and MUST NOT be changed (PATTERNS §Shared Patterns explicitly forbids this — Plan §9 scopes the bump to text, not data-viz fills). Only modify the occurrence inside the `.tooltip .tt-ml { … }` CSS rule.

    Edit B (SHIP-07, /map/ UI unlink, D-15/D-16):
    Locate the `<div class="site-footer">` block around line 367-369 per PATTERNS §2c. It currently reads:
    ```html
    <div class="site-footer">
      <a href="/map/">Cocktail Map</a> · <a href="/map/about.html">About</a>
    </div>
    ```
    Replace the inner content with an HTML comment explaining the retirement:
    ```html
    <div class="site-footer">
      <!-- UI links retired this milestone per SHIP-07; /map/ remains reachable by URL -->
    </div>
    ```
    Keep the `<div class="site-footer">` + `</div>` tags intact so the existing CSS padding/height stays. Per D-15, do NOT delete `public/map/` files. Per PATTERNS §Scope Reality Check, do NOT touch `public/privacy.html` or `public/terms.html` (they reference `/map/about.html` legitimately as the About page).
  </action>
  <verify>
    <automated>grep -qE "\\.tooltip \\.tt-ml[^}]*color: #e6d670" public/index.html &amp;&amp; [ "$(grep -cE "\\.tt-ml[^}]*color: #d4c45a" public/index.html)" = "0" ] &amp;&amp; [ "$(grep -cE '&lt;a [^&gt;]*href="/map' public/index.html)" = "0" ] &amp;&amp; grep -q "const LEMON = '#d4c45a'" public/index.html &amp;&amp; grep -q "UI links retired this milestone per SHIP-07" public/index.html</automated>
  </verify>
  <acceptance_criteria>
    - `grep -cE "\.tooltip \.tt-ml[^}]*color: #e6d670" public/index.html` returns at least `1`.
    - `grep -cE "\.tt-ml[^}]*color: #d4c45a" public/index.html` returns `0`.
    - `grep -cE '&lt;a [^&gt;]*href="/map' public/index.html` returns `0` (zero anchors pointing at /map or /map/*).
    - `grep -c "const LEMON = '#d4c45a'" public/index.html` returns `1` (D3 fill constant preserved).
    - `grep -c "'#d4c45a'" public/index.html` returns at least `2` (D3 fill uses preserved — LEMON constant + fruit_liqueur return statement).
    - `grep -q "UI links retired this milestone per SHIP-07" public/index.html` matches.
    - `grep -c 'class="site-footer"' public/index.html` still returns at least `1` (footer div not deleted, only emptied).
  </acceptance_criteria>
  <done>.tt-ml numeric is #e6d670; /map/ UI anchors are gone from site-footer; D3 tree-node LEMON fills unchanged; privacy.html/terms.html untouched.</done>
</task>

<task type="auto">
  <name>Task 3: Verify luminance-based slot-label picker and --ml-num already satisfy D-05 in recipe.html (SHIP-03 verify-only)</name>
  <files>public/recipe.html</files>
  <read_first>
    - public/recipe.html (focus on the IIFE around lines 340-390 where hexLuminance/labelColorForHex live per PATTERNS §4)
    - public/recipe.html lines 20-30 (the `:root { --ml-num: #e6d670 }` declaration per PATTERNS §Scope Reality Check D-05 row)
    - .planning/phases/04-cleanup-qa-deploy/04-PATTERNS.md §4 (recommendation: verify, do NOT extract)
    - .planning/phases/02-recipe-view/02-VERIFICATION.md (confirms RECIPE-05 chain already verified)
  </read_first>
  <action>
    VERIFY-ONLY task. Do NOT extract the luminance picker to pie.js. Do NOT edit recipe.html.
    Confirm these pre-existing conditions hold:
    1. `public/recipe.html` contains a function definition `function hexLuminance(hex)` and a function definition `function labelColorForHex(hex)`.
    2. `labelColorForHex` returns `'#ffffff'` when luminance is low and `'#111111'` otherwise (threshold 140 per PATTERNS §4 excerpt).
    3. `labelColorForHex(...)` is actually invoked at least once in recipe.html (the call site per PATTERNS §4 is `el.style.color = labelColorForHex(hex)` around line 379).
    4. `public/recipe.html` contains the CSS declaration `--ml-num: #e6d670` (already applied in Phase 2 per PATTERNS §Scope Reality Check).
    If any condition fails, STOP and flag — this is a regression from Phase 2 and the plan set assumptions are invalid. Do not re-implement; escalate.
  </action>
  <verify>
    <automated>grep -q "function hexLuminance" public/recipe.html &amp;&amp; grep -q "function labelColorForHex" public/recipe.html &amp;&amp; grep -q "labelColorForHex(" public/recipe.html &amp;&amp; grep -q -- "--ml-num: #e6d670" public/recipe.html &amp;&amp; grep -qE "return hexLuminance\\([^)]+\\) *&lt; *140 *\\? *'#ffffff' *: *'#111111'" public/recipe.html</automated>
  </verify>
  <acceptance_criteria>
    - `grep -c "function hexLuminance" public/recipe.html` returns `1`.
    - `grep -c "function labelColorForHex" public/recipe.html` returns `1`.
    - `grep -c "labelColorForHex(" public/recipe.html` returns at least `2` (definition + one call site).
    - `grep -c -- "--ml-num: #e6d670" public/recipe.html` returns `1`.
    - `grep -cE "return hexLuminance\([^)]+\) *&lt; *140 *\? *'#ffffff' *: *'#111111'" public/recipe.html` returns `1` (the threshold + black/white pick).
    - `git diff --stat public/recipe.html` shows ZERO changes after this task (verify-only).
  </acceptance_criteria>
  <done>Luminance picker + ml-num bump verified intact in recipe.html; no edits performed; D-05 requirements satisfied by existing code.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| browser ↔ static HTML | User input via DOM events only; no new input surface introduced by this plan |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-04-01 | I (Info disclosure) | /map/ URL remains reachable | accept | Per SHIP-07 + D-15 this is explicit user directive; /map/ content is already public, no new exposure |
| T-04-02 | T (Tampering) | Inline CSS edits in index.html | accept | No script or data paths modified; only display colors. No attack surface changed. |
</threat_model>

<verification>
End-of-plan checks:
- `grep -cE "\.tt-ml[^}]*color: #d4c45a" public/index.html` returns `0`.
- `grep -c "color: #4a4640" public/index.html` returns `0`.
- `grep -cE '&lt;a [^&gt;]*href="/map' public/index.html` returns `0`.
- `grep -c "const LEMON = '#d4c45a'" public/index.html` returns `1` (D3 fills preserved).
- `git diff --stat public/recipe.html` shows zero changes.
- `git diff --stat public/index.html` shows one file changed.
</verification>

<success_criteria>
- SHIP-03: Plan §9 text contrast bumps applied (footer + ml numeric); luminance label picker verified live in recipe.html.
- SHIP-07: Zero `/map/` UI anchor refs in public/index.html; `public/map/` files untouched; privacy/terms unchanged.
</success_criteria>

<output>
After completion, create `.planning/phases/04-cleanup-qa-deploy/04-02-SUMMARY.md`.
</output>
