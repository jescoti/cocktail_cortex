# Phase 4: Cleanup, QA & Deploy - Discussion Log

> **Audit trail only.** Decisions live in `04-CONTEXT.md`.

**Date:** 2026-04-20
**Phase:** 04-cleanup-qa-deploy
**Mode:** --auto (recommended defaults selected without interactive questions)
**Areas auto-resolved:** Server Redirect, Asset Paths & Manifest, Accessibility Audit, QA Test Matrix, Deploy Sequence, /map/ Retirement

---

## Server Redirect (SHIP-01)

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect `/` → `/index.html`, keep `/api/palette` | Recommended — matches SHIP-01 exactly; Fly palette editor still works | ✓ |
| Redirect `/` → `/index.html`, drop `/api/palette` | Breaks Fly admin workflow | |
| Leave redirect as-is | Would violate SHIP-01 | |

**Rationale (auto):** SHIP-01 locks the target. Keeping `/api/palette` is explicitly called out. No ambiguity.

---

## Asset Paths & Manifest (SHIP-02)

| Option | Description | Selected |
|--------|-------------|----------|
| Root-relative `/assets/…` everywhere + minimal manifest (favicon + icons, no PWA) | Recommended — matches existing convention, satisfies SHIP-02 with minimum surface area | ✓ |
| Full PWA manifest with install prompt | Scope creep; not in requirements | |
| Leave relative paths, fix manifest only | Leaves SHIP-02 partly unmet | |

---

## Accessibility Audit (SHIP-03)

| Option | Description | Selected |
|--------|-------------|----------|
| Execute §9 table bumps exactly + one Lighthouse automated pass, fix blockers only | Recommended — §9 is prescriptive; Lighthouse catches the rest | ✓ |
| §9 bumps only, no automated tool | Cheaper but may miss accessible-name issues | |
| Full WCAG 2.1 AA audit with axe-core in CI | Over-scoped for milestone | |

---

## QA Test Matrix (SHIP-04)

| Option | Description | Selected |
|--------|-------------|----------|
| Real devices (iOS Safari + Android Chrome, user's phones) at 375 + one larger, DevTools emulation for 414/768/1280 | Recommended — pragmatic real-device coverage where it matters | ✓ |
| All widths on real devices | Requires device lab access — not available | |
| DevTools emulation only | Misses iOS Safari gesture/rubber-band reality | |
| BrowserStack / cloud device cloud | Over-scoped, cost, time | |

**Failure handling:** Fix-in-place (blocker). Any §10 row failing blocks deploy.

---

## Deploy Sequence (SHIP-05, SHIP-06)

| Option | Description | Selected |
|--------|-------------|----------|
| Fly staging first (smoke redirect + palette editor) → DreamHost prod | Recommended — Fly catches server regressions, DreamHost is pure static | ✓ |
| DreamHost first, Fly second | Production first is riskier with the same cost | |
| Parallel | No isolation between envs for regression triage | |

**Post-deploy smoke on prod:** load `/`, tap leaf → See recipe →, toggle ★, open Favorites sheet.

---

## `/map/` Retirement (SHIP-07)

| Option | Description | Selected |
|--------|-------------|----------|
| Keep files, remove UI refs only | Recommended — satisfies SHIP-07 ("reachable by URL but no UI link") | ✓ |
| Delete `public/map/` entirely | Violates SHIP-07 — URL must remain reachable | |
| Keep files, keep UI refs | Violates SHIP-07 | |

---

## Claude's Discretion

- Manifest icon generation workflow (source image, PNG export)
- Exact row format in `04-VERIFICATION.md` QA log
- Whether to add a pre-deploy sanity script (Claude: no — keep convention)

## Deferred Ideas

- Automated device matrix testing
- PWA install prompt / service worker
- axe-core in CI
- Minor Lighthouse warnings on decorative SVG
