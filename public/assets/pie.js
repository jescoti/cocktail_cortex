// Shared pie geometry + SVG renderer for cocktail-cartography.
// - Pure geometry (wedgesFor, wedgePath, bearingToPoint) has no dependencies.
// - renderPie reads COLOR and ING from palette.js to color wedges; DOM-only, no event wiring.
//   Consumers (public/recipe.html, viz/ingredient-pie/recipe-page.html) attach their own listeners.

import { COLOR, ING } from './palette.js';

const DEFAULT_UNIT_ML = 30;
export { DEFAULT_UNIT_ML };

// ====================================================================
//   GEOMETRY
// ====================================================================
export const PIE_CX = 110, PIE_CY = 110, PIE_R = 100;

export function bearingToPoint(bearing, r = PIE_R) {
  const rad = bearing * Math.PI / 180;
  return [PIE_CX + r * Math.sin(rad), PIE_CY - r * Math.cos(rad)];
}

export function wedgePath(startBearing, endBearing) {
  const sweep = endBearing - startBearing;
  if (sweep < 0.05) return '';
  if (sweep > 359.99) {
    return `M ${PIE_CX} ${PIE_CY - PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${2*PIE_R} a ${PIE_R} ${PIE_R} 0 1 1 0 ${-2*PIE_R} Z`;
  }
  const [sx, sy] = bearingToPoint(startBearing);
  const [ex, ey] = bearingToPoint(endBearing);
  const large = sweep > 180 ? 1 : 0;
  return `M ${PIE_CX} ${PIE_CY} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${PIE_R} ${PIE_R} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`;
}

// Resolve drink slots → list of wedge specs with bearings.
//
// Anchors (compass bearings, CW positive):
//   BL (base):   no BR → centered at 6 o'clock (180° ± span/2); BR declared → hugs 9-o'clock, sweeps to 6
//   BR (sub-base): anchor at 90 (3 o'clock), sweep CW → [90, 90+span]
//   TL (sour/anchor): anchor at 12 (360°), sweep CCW → [360-span, 360]
//                      Solo small (<45°): centered in TL quadrant (315° ± span/2)
//   TR (sweetener/accent): anchor at 12 (0°), sweep CW → [0, span]
//                      Solo small (<45°): centered in TR quadrant (45° ± span/2)
//                      TL absent: TR centers at 12 with cap 180° (50/50 Martini)
export function wedgesFor(drink) {
  const unit = drink.unit_ml || DEFAULT_UNIT_ML;
  const s = drink.slots;
  const hasSubBase = !!s.br;
  const out = [];

  if (s.bl) {
    const brSpan = s.br ? Math.min((s.br.ml / unit) * 90, 90) : 0;
    const maxSpan = hasSubBase ? (180 - brSpan) : 180;
    const span = Math.min((s.bl.ml / unit) * 90, maxSpan);
    if (hasSubBase) {
      out.push({ slot:'bl', ...s.bl, start:270-span, end:270 });
    } else {
      out.push({ slot:'bl', ...s.bl, start:180-span/2, end:180+span/2 });
    }
  }
  if (s.br) {
    const span = Math.min((s.br.ml / unit) * 90, 90);
    out.push({ slot:'br', ...s.br, start:90, end:90+span });
  }
  const tlSpanRaw = s.tl ? Math.min((s.tl.ml / unit) * 90, 180) : 0;
  const tlOverflow = Math.max(0, tlSpanRaw - 90);  // how far TL bleeds past its quadrant
  if (s.tl) {
    if (tlSpanRaw <= 90) {
      // Fits in TL quadrant: anchor at 12, sweep CCW → gap lands at 9-o'clock side.
      if (tlSpanRaw < 45) {
        out.push({ slot:'tl', ...s.tl, start:315-tlSpanRaw/2, end:315+tlSpanRaw/2 });
      } else {
        out.push({ slot:'tl', ...s.tl, start:360-tlSpanRaw, end:360 });
      }
    } else {
      // Overflow: center at 12, mirroring the centered base at 6.
      out.push({ slot:'tl', ...s.tl, start:-tlSpanRaw/2, end:tlSpanRaw/2 });
    }
  }
  if (s.tr) {
    const items = Array.isArray(s.tr) ? s.tr : [s.tr];
    const totalMl = items.reduce((a,b) => a + b.ml, 0);
    // If TL overflows into the TR quadrant, TR has less room.
    const availableTR = 90 - tlOverflow / 2;
    const maxSpan = !s.tl ? 180 : availableTR;
    const totalSpan = Math.min((totalMl / unit) * 90, maxSpan);
    const tlFull = tlSpanRaw >= 89.99;
    if (!s.tl) {
      // Centered at 12, sweep CW across both top quadrants (up to 180°)
      let cursor = -totalSpan / 2;
      for (const item of items) {
        const portion = (item.ml / totalMl) * totalSpan;
        out.push({ slot:'tr', ...item, start:cursor, end:cursor+portion });
        cursor += portion;
      }
    } else if (tlFull && totalSpan < 90) {
      // Mouth avoidance: TL fills its quadrant, TR partial → anchor TR at 3 o'clock,
      // sweep CCW toward 12. Leaves any gap on the 3-o'clock side rather than at 12.
      let anchor = 90;
      for (const item of items) {
        const portion = (item.ml / totalMl) * totalSpan;
        out.push({ slot:'tr', ...item, start:anchor-portion, end:anchor });
        anchor -= portion;
      }
    } else {
      // Both partial (or both full) → anchor at 12, sweep CW. Sour-family default.
      let cursor = 0;
      for (const item of items) {
        const portion = (item.ml / totalMl) * totalSpan;
        out.push({ slot:'tr', ...item, start:cursor, end:cursor+portion });
        cursor += portion;
      }
    }
  }
  return out;
}

// ====================================================================
//   RENDERER
// ====================================================================
// Returns a pure <svg> DOM element. No event listeners — consumers attach
// their own via event delegation on the [data-slot] / [data-bucket] attrs.
export function renderPie(drink) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 220 220');

  const guide = document.createElementNS(NS, 'circle');
  guide.setAttribute('cx', PIE_CX);
  guide.setAttribute('cy', PIE_CY);
  guide.setAttribute('r', PIE_R);
  guide.setAttribute('class', 'pie-guide');
  svg.appendChild(guide);

  for (const w of wedgesFor(drink)) {
    const ingMeta = ING[w.ing] || { bucket:'misc', label:w.ing };
    const color = COLOR[ingMeta.bucket] || COLOR.misc;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', wedgePath(w.start, w.end));
    path.setAttribute('fill', color);
    path.setAttribute('class', 'pie-slice');
    path.dataset.ing = w.ing;
    path.dataset.slot = w.slot;
    path.dataset.bucket = ingMeta.bucket;
    svg.appendChild(path);
  }
  return svg;
}
