import { CATALOG } from './catalog';
import { linkDistance, linkValid } from './links';
import { BOARD_W, FLOOR_Y, toLocal, toWorld } from './simulation';
import type { Placement } from './types';

type V = { x: number; y: number };

export function corners(p: Placement, pad = 0): V[] {
  const s = CATALOG[p.t].size(p);
  const oy = s.oy ?? 0;
  const hw = s.w / 2 + pad, hh = s.h / 2 + pad;
  return [
    toWorld({ ...p, f: false }, -hw, -hh + oy),
    toWorld({ ...p, f: false }, hw, -hh + oy),
    toWorld({ ...p, f: false }, hw, hh + oy),
    toWorld({ ...p, f: false }, -hw, hh + oy),
  ];
}

function project(poly: V[], ax: V) {
  let min = Infinity, max = -Infinity;
  for (const v of poly) { const d = v.x * ax.x + v.y * ax.y; if (d < min) min = d; if (d > max) max = d; }
  return [min, max];
}

/** Separating-axis test for two convex polygons (with a small tolerance). */
export function polysOverlap(a: V[], b: V[], tol = 1) {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i], p2 = poly[(i + 1) % poly.length];
      const ax = { x: -(p2.y - p1.y), y: p2.x - p1.x };
      const len = Math.hypot(ax.x, ax.y) || 1;
      ax.x /= len; ax.y /= len;
      const [a0, a1] = project(a, ax);
      const [b0, b1] = project(b, ax);
      if (a1 - tol <= b0 || b1 - tol <= a0) return false;
    }
  }
  return true;
}

export function hitTest(p: Placement, x: number, y: number, pad = 6) {
  if (CATALOG[p.t].link) return linkDistance(p, x, y) <= Math.max(pad, 12);
  const s = CATALOG[p.t].size(p);
  const l = toLocal({ ...p, f: false }, x, y);
  const minHalf = 18; // generous touch targets for small fingers
  const hw = Math.max(s.w / 2 + pad, minHalf), hh = Math.max(s.h / 2 + pad, minHalf);
  return Math.abs(l.x) <= hw && Math.abs(l.y - (s.oy ?? 0)) <= hh;
}

/** Distance (board units) from a point to a part's outline; 0 when the point is on the part. */
export function hitDistance(p: Placement, x: number, y: number) {
  if (CATALOG[p.t].link) return linkDistance(p, x, y);
  const s = CATALOG[p.t].size(p);
  const l = toLocal({ ...p, f: false }, x, y);
  const dx = Math.max(0, Math.abs(l.x) - s.w / 2), dy = Math.max(0, Math.abs(l.y - (s.oy ?? 0)) - s.h / 2);
  return Math.hypot(dx, dy);
}

/** A placement is valid if it is on the board and doesn't overlap other parts (links: see core/links.ts). */
export function placementValid(p: Placement, others: Placement[]) {
  // links (belt, cord) never collide: they are valid when both ends sit on suitable parts
  if (CATALOG[p.t].link) return linkValid(p, others);
  const poly = corners(p);
  for (const v of poly) {
    if (v.x < -2 || v.x > BOARD_W + 2 || v.y > FLOOR_Y + 3 || v.y < -60) return false;
  }
  if (CATALOG[p.t].ghost) return true;
  for (const o of others) {
    if (o === p || CATALOG[o.t].ghost) continue;
    if (polysOverlap(poly, corners(o), 2)) return false;
  }
  return true;
}
