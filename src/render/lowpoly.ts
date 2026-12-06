// Low-poly solids drawn in 2D: a planet made of flat triangles that turns slowly, a faceted
// crystal, a wireframe for the lab's blueprints. Flat shading with the game's light (from the
// top-left, docs/ESTILO.md), an ink outline, and an entrance where every triangle flies in from
// space and clicks into place. No 3D library: an orthographic projection and back-face culling
// are all a convex solid needs.
import { mix } from './color';

const NIGHT = '#120a26';

type C = CanvasRenderingContext2D;
export type V3 = [number, number, number];
export interface Mesh { v: V3[]; f: [number, number, number][] }

const norm = (p: V3): V3 => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** a sphere of triangles: detail 0 = 20 faces, 1 = 80, 2 = 320 (each step splits every triangle in four) */
export function icosphere(detail: number): Mesh {
  const t = (1 + Math.sqrt(5)) / 2;
  const v: V3[] = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as V3[]).map(norm);
  let f: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let d = 0; d < detail; d++) {
    const mid = new Map<string, number>();
    const m = (a: number, b: number) => {
      const k = a < b ? `${a},${b}` : `${b},${a}`;
      let i = mid.get(k);
      if (i === undefined) { i = v.length; v.push(norm([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2])); mid.set(k, i); }
      return i;
    };
    f = f.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]] as [number, number, number][]; });
  }
  return { v, f };
}

/** a lumpy rock (a small moon like Phobos): the sphere's corners pushed in and out, the same way every time */
export function rock(detail: number, seed: number, amount = 0.22): Mesh {
  const s = icosphere(detail);
  return { v: s.v.map((p, i) => { const k = 1 - amount / 2 + hash(i * 7.31 + seed) * amount; return [p[0] * k, p[1] * k, p[2] * k] as V3; }), f: s.f };
}

/** a crystal: a ring of n sides with a tall point on top and a short one below */
export function gem(n = 6, top = 1.55, bottom = 0.9, ringY = 0.2, width = 0.62): Mesh {
  const v: V3[] = [[0, top, 0], [0, -bottom, 0]];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; v.push([Math.cos(a) * width, ringY, Math.sin(a) * width]); }
  const f: [number, number, number][] = [];
  for (let i = 0; i < n; i++) { const a = 2 + i, b = 2 + ((i + 1) % n); f.push([0, b, a], [1, a, b]); }
  return { v, f };
}

/**
 * a crystal shard growing out of rock: a prism of n sides (base at the origin, so it turns about
 * where it grows), `len` tall up to the shoulder, then a point `tip` long; `w` = its half-width
 */
export function shard(n: number, len: number, tip: number, w: number): Mesh {
  const v: V3[] = [[0, 0, 0], [0, len + tip, 0]];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; v.push([Math.cos(a) * w, 0, Math.sin(a) * w]); }
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; v.push([Math.cos(a) * w, len, Math.sin(a) * w]); }
  const f: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, b0 = 2 + i, b1 = 2 + j, t0 = 2 + n + i, t1 = 2 + n + j;
    f.push([b0, t1, b1], [b0, t0, t1], [t0, 1, t1], [0, b0, b1]);
  }
  return { v, f };
}

/** a steady pseudo-random number in [0, 1) */
export function hash(x: number) { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

export interface Solid {
  mesh: Mesh;
  x: number; y: number; r: number;
  /** the colour of a face, from where it sits on the solid (unit coordinates, y up) */
  color: (p: V3, i: number) => string;
  /** turn about the solid's own axis (radians) */
  spin: number;
  /** the axis leans sideways (radians), and toward or away from us */
  tilt?: number; lean?: number;
  /** how dark the far side gets (0 = no shading, 1 = black) */
  shade?: number;
  /** 0 → 1: the triangles flying in from space and settling into place (1 = built) */
  build?: number;
  /** how far apart the facets read: a thin line of the face's own colour, darker */
  facet?: number;
  outline?: string | null;
  /** outline every visible face (a crystal) instead of the round silhouette (a planet) */
  edges?: boolean;
  /** width of the outline (default: 3 round a planet, a twentieth of the size between facets) */
  line?: number;
}

// the game's light: from the top-left and a little in front
const LIGHT = norm([-0.55, 0.62, 0.56]);
const shadeCache = new Map<string, string>();
function shaded(col: string, k: number) {
  const q = Math.round(k * 16) / 16;
  const key = `${col}|${q}`;
  let s = shadeCache.get(key);
  if (!s) {
    // the dark side goes toward a deep night, not grey: the colour keeps its hue
    s = q >= 0.5 ? mix(col, '#ffffff', (q - 0.5) * 0.5) : mix(col, NIGHT, (0.5 - q) * 1.2);
    if (shadeCache.size > 4000) shadeCache.clear();
    shadeCache.set(key, s);
  }
  return s;
}

function rotator(spin: number, tilt: number, lean: number) {
  const cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt), cl = Math.cos(lean), sl = Math.sin(lean);
  return (p: V3): V3 => {
    // spin about y, then lean toward us (about x), then tilt sideways (about z)
    const x1 = p[0] * cs + p[2] * ss, z1 = -p[0] * ss + p[2] * cs, y1 = p[1];
    const y2 = y1 * cl - z1 * sl, z2 = y1 * sl + z1 * cl;
    return [x1 * ct - y2 * st, x1 * st + y2 * ct, z2];
  };
}

const easeOutBack = (u: number) => { const k = 1.6; return 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2; };

/** draws a solid (board coordinates); returns nothing, keeps no state */
export function drawSolid(c: C, s: Solid) {
  const { mesh, x, y, r } = s;
  const rot = rotator(s.spin, s.tilt ?? 0, s.lean ?? 0);
  const P = mesh.v.map(rot);
  const build = s.build ?? 1;
  const shade = s.shade ?? 0.75;
  const faces: { i: number; z: number; n: V3 }[] = [];
  const normals: V3[] = [];
  for (let i = 0; i < mesh.f.length; i++) {
    const [a, b, cc] = mesh.f[i];
    const n = norm(cross(sub(P[b], P[a]), sub(P[cc], P[a])));
    normals.push(n);
    if (n[2] <= 0.0005) continue;
    faces.push({ i, z: (P[a][2] + P[b][2] + P[cc][2]) / 3, n });
  }
  const built = build >= 1;
  // far faces first (only matters for solids that are not round, and while they fly in)
  faces.sort((p, q) => p.z - q.z);
  c.save();
  c.lineJoin = 'round';
  for (const { i, n } of faces) {
    const [a, b, cc] = mesh.f[i];
    const center: V3 = [(mesh.v[a][0] + mesh.v[b][0] + mesh.v[cc][0]) / 3, (mesh.v[a][1] + mesh.v[b][1] + mesh.v[cc][1]) / 3, (mesh.v[a][2] + mesh.v[b][2] + mesh.v[cc][2]) / 3];
    const lam = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const col = shaded(s.color(center, i), 1 - shade + shade * lam);
    let dx = 0, dy = 0, sc = 1, al = 1;
    if (build < 1) {
      // each triangle comes from its own direction, a little after the one before
      const delay = hash(i * 3.7) * 0.45, u = Math.min(1, Math.max(0, (build - delay) / 0.55));
      if (u <= 0) continue;
      const e = easeOutBack(u), ang = hash(i * 9.1) * Math.PI * 2, far = (1 - e) * r * (3 + hash(i * 5.3) * 4);
      dx = Math.cos(ang) * far; dy = Math.sin(ang) * far; sc = 0.4 + 0.6 * Math.min(1, e); al = Math.min(1, u * 2.5);
    }
    const pts = [P[a], P[b], P[cc]];
    const mx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, my = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    c.globalAlpha = al;
    c.beginPath();
    pts.forEach((p, k) => {
      const px = x + dx + (mx + (p[0] - mx) * sc) * r, py = y + dy - (my + (p[1] - my) * sc) * r;
      if (k) c.lineTo(px, py); else c.moveTo(px, py);
    });
    c.closePath();
    c.fillStyle = col; c.fill();
    // the same colour around it hides the hairline seams between triangles (or a slightly darker one marks the facets)
    if (s.facet) { c.lineWidth = 1; c.strokeStyle = shaded(s.color(center, i), (1 - shade + shade * lam) * (1 - s.facet)); c.stroke(); }
    else { c.lineWidth = 1; c.strokeStyle = col; c.stroke(); }
    // while the triangles fly in, each one has its own outline
    if (s.edges && s.outline && !built) { c.lineWidth = s.line ?? Math.max(1.5, r * 0.05); c.strokeStyle = s.outline; c.stroke(); }
  }
  c.globalAlpha = 1;
  if (s.edges && s.outline && built) {
    // only the edges you would draw by hand: the outline, and where one facet turns into another
    // (not the diagonal that splits a flat four-sided face into two triangles)
    const seen = new Map<string, number>();
    const vis = (i: number) => normals[i][2] > 0.0005;
    c.beginPath();
    mesh.f.forEach((f, i) => {
      for (const [p, q] of [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]]) {
        const k = p < q ? `${p},${q}` : `${q},${p}`;
        const j = seen.get(k);
        if (j === undefined) { seen.set(k, i); continue; }
        const a = normals[i], b = normals[j];
        const draw = vis(i) !== vis(j) || (vis(i) && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 0.995);
        if (draw) { c.moveTo(x + P[p][0] * r, y - P[p][1] * r); c.lineTo(x + P[q][0] * r, y - P[q][1] * r); }
      }
    });
    c.lineWidth = s.line ?? Math.max(1.5, r * 0.05); c.lineCap = 'round'; c.strokeStyle = s.outline; c.stroke();
  }
  if (!s.edges && s.outline !== null && built) {
    c.lineWidth = s.line ?? 3; c.strokeStyle = s.outline ?? 'rgba(45,35,71,.6)';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}

/** a wireframe, the way a technical drawing shows a solid: front edges solid, hidden ones dashed */
export function drawWire(c: C, mesh: Mesh, x: number, y: number, r: number, spin: number, tilt: number, lean: number, col: string) {
  const rot = rotator(spin, tilt, lean);
  const P = mesh.v.map(rot);
  const front = new Map<string, boolean>();
  for (const [a, b, cc] of mesh.f) {
    const n = cross(sub(P[b], P[a]), sub(P[cc], P[a]));
    const vis = n[2] > 0;
    for (const [p, q] of [[a, b], [b, cc], [cc, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; front.set(k, (front.get(k) ?? false) || vis); }
  }
  c.save();
  c.strokeStyle = col; c.lineCap = 'round';
  for (const pass of [false, true]) {
    c.setLineDash(pass ? [] : [5, 7]); c.lineWidth = pass ? 2.5 : 1.5;
    c.beginPath();
    for (const [k, vis] of front) {
      if (vis !== pass) continue;
      const [p, q] = k.split(',').map(Number);
      c.moveTo(x + P[p][0] * r, y - P[p][1] * r); c.lineTo(x + P[q][0] * r, y - P[q][1] * r);
    }
    c.stroke();
  }
  c.restore();
}
