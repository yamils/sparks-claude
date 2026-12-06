// The low-poly things that move in some backgrounds: planets that turn in the space levels, the
// singing crystal floating in the mine, a solid being drawn on the lab's blueprints. The rest of
// each background is painted once (backgrounds.ts); these are drawn on top of it every frame.
import { INK, star } from './art';
import { alpha, mix } from './color';
import { drawSolid, drawWire, gem, hash, icosphere, rock, shard, type Mesh, type Solid, type V3 } from './lowpoly';

type C = CanvasRenderingContext2D;

/** the backgrounds that have one */
export const LOWPOLY = new Set(['moon', 'jupiter', 'mars', 'orbit', 'space', 'mine', 'blueprint']);

const meshes = new Map<string, Mesh>();
const mesh = (key: string, make: () => Mesh) => { let m = meshes.get(key); if (!m) { m = make(); meshes.set(key, m); } return m; };
const sphere = (lite: boolean) => mesh(`s${lite ? 1 : 2}`, () => icosphere(lite ? 1 : 2));

/**
 * A big planet is drawn into a picture of its own, redrawn 20 times a second (it turns slowly, so
 * nobody sees the steps) and copied to the board every frame: the triangles are not filled 60
 * times a second on a phone.
 */
const sprites = new Map<string, { cv: HTMLCanvasElement; key: string }>();
function cachedSolid(c: C, id: string, s: Solid, t: number) {
  if ((s.build ?? 1) < 1) { drawSolid(c, s); return; }
  const k = Math.max(0.25, Math.hypot(c.getTransform().a, c.getTransform().b));
  const pad = 6, size = s.r * 2 + pad * 2;
  const key = `${Math.floor(t * 20)}|${k.toFixed(3)}|${s.mesh.f.length}`;
  let sp = sprites.get(id);
  if (!sp) { sp = { cv: document.createElement('canvas'), key: '' }; sprites.set(id, sp); }
  if (sp.key !== key) {
    const px = Math.ceil(size * k);
    if (sp.cv.width !== px) { sp.cv.width = px; sp.cv.height = px; }
    const g = sp.cv.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px);
    g.setTransform(k, 0, 0, k, 0, 0);
    drawSolid(g, { ...s, x: s.r + pad, y: s.r + pad });
    sp.key = key;
  }
  c.drawImage(sp.cv, s.x - s.r - pad, s.y - s.r - pad, size, size);
}

const len = (p: V3) => Math.hypot(p[0], p[1], p[2]) || 1;
const dot = (p: V3, q: V3) => (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / len(p);
const dir = (lat: number, lon: number): V3 => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];

// ------------------------------------------------------------------ colours of each world
/** our planet: oceans, green and dry land, ice at the poles */
function earthColor(p: V3, i: number) {
  if (Math.abs(p[1]) > 0.8) return '#eef6ff';
  const land = Math.sin(p[0] * 3.1 + 1.7) + Math.sin(p[1] * 2.6 + p[2] * 1.9) * 0.9 + Math.sin(p[2] * 3.7 - p[0] * 1.3) * 0.7;
  if (land > 0.45) return hash(i * 2.1) > 0.7 ? '#d9c07a' : hash(i * 4.4) > 0.5 ? '#6cc26a' : '#58b05a';
  return hash(i * 0.77) > 0.5 ? '#3a8fe0' : '#3383d6';
}
const JUP = ['#f4e3c3', '#e2b07a', '#f7ead2', '#c98552', '#f0d8b0', '#d99b63', '#f6e5c8', '#b9774a', '#efd3a8', '#d28f5a', '#f4e3c3', '#e2b07a'];
const SPOT = dir(-0.36, 0.5);
/** Jupiter: cream and brown bands and the Great Red Spot, which turns with it */
function jupiterColor(p: V3) {
  const d = dot(p, SPOT);
  if (d > 0.975) return '#c2553a';
  if (d > 0.955) return '#e88a62';
  return JUP[Math.min(JUP.length - 1, Math.floor(((p[1] / len(p) + 1) / 2) * JUP.length))];
}
const RINGED = ['#f6bd60', '#efa45a', '#f6bd60', '#f8cc7f', '#e48a56', '#f6bd60', '#efa45a'];
function ringedColor(p: V3) { return RINGED[Math.min(RINGED.length - 1, Math.floor(((p[1] / len(p) + 1) / 2) * RINGED.length))]; }
/** the Moon: grey, with dark seas and craters */
function moonColor(p: V3, i: number) {
  if (hash(i * 3.3) < 0.1) return '#a3a1ab';
  const sea = Math.sin(p[0] * 2.4 + 0.6) + Math.sin(p[1] * 3.1 - p[2] * 1.7);
  return sea > 1.1 ? '#9d9ba6' : hash(i) > 0.5 ? '#cfcdd5' : '#c3c1ca';
}
const rockColor = (base: string, dark: string) => (_p: V3, i: number) => (hash(i * 5.9) < 0.18 ? dark : base);
const CRYSTAL = ['#8e7dff', '#b6a6ff', '#6f5ce8', '#a493ff', '#cdbfff'];

// ------------------------------------------------------------------ the mine's crystals
// The clusters on the walls are made the same way as the crystal that sings (faceted shards, the
// game's light from the top-left), so they read as one family. They don't move: they are painted
// once with the background (backgrounds.ts → mine), and only their answering glow is drawn live.

/** where they grow: s < 0 hangs from the ceiling; |s| is the size */
export const MINE_CLUSTERS = [
  { x: 70, y: 300, s: 1.1, col: '#4cc9f0' },
  { x: 1210, y: 330, s: 1.0, col: '#ff8fd8' },
  { x: 410, y: 70, s: -0.8, col: '#b8f28a' },
  { x: 860, y: 80, s: -0.7, col: '#8e7dff' },
  { x: 60, y: 600, s: 0.8, col: '#8e7dff' },
  { x: 1220, y: 620, s: 0.8, col: '#4cc9f0' },
];
/** the rock over the tunnel's arch where the crystal that sings was born */
const BED = { x: 640, y: 300 };
const crystalLine = (col: string) => mix(col, INK, 0.62);
// [offset, length, lean] of each shard in a cluster, back ones first
const SHARDS: [number, number, number][] = [[-30, 50, -0.35], [28, 60, 0.32], [0, 86, 0.02], [46, 34, 0.55], [-12, 40, -0.1]];

function paintShard(c: C, x: number, y: number, len: number, w: number, lean: number, col: string, seed: number) {
  // four sides, like the game's drawn crystals: a lit face and a shaded one, and a point
  const m = shard(4, len * 0.74, len * 0.26, w);
  drawSolid(c, {
    mesh: m, x, y, r: 1, spin: 0.55 + hash(seed) * 0.45, tilt: -lean, lean: 0.1, shade: 0.65,
    color: (_p, i) => (i % 4 === 2 ? mix(col, '#ffffff', 0.25) : col), edges: true, outline: crystalLine(col), line: 2.5,
  });
}

/** a cluster of faceted crystal shards, with its glow (painted once, into the background) */
export function paintCrystalCluster(c: C, cl: (typeof MINE_CLUSTERS)[number], i: number) {
  const up = cl.s > 0 ? 1 : -1, k = Math.abs(cl.s);
  const g = c.createRadialGradient(cl.x, cl.y - up * 30 * k, 0, cl.x, cl.y - up * 30 * k, 120 * k);
  g.addColorStop(0, alpha(cl.col, 0.35)); g.addColorStop(1, alpha(cl.col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(cl.x, cl.y - up * 30 * k, 120 * k, 0, Math.PI * 2); c.fill();
  SHARDS.forEach(([dx, len, lean], j) => {
    const L = len * k * (0.9 + hash(i * 13 + j) * 0.2);
    // hanging ones point down: turned half a circle about where they grow
    paintShard(c, cl.x + dx * k, cl.y, L, 15 * k, up > 0 ? lean : Math.PI - lean, cl.col, i * 7 + j);
  });
  c.fillStyle = 'rgba(255,255,255,.9)';
  star(c, cl.x - 8 * k, cl.y - up * 70 * k, 7 * k, 2.2 * k, 4); c.fill();
}

/** the crystal bed: small shards growing out of the stone of the arch, fanning out along its curve */
export function paintCrystalBed(c: C) {
  const { x, y } = BED;
  // the arch's outer stone is a half circle of radius 170 whose top is at BED.y
  const R = 170, cy = y + R;
  ([[-0.46, 34], [0.48, 30], [-0.27, 48], [0.29, 44], [-0.09, 60], [0.11, 52]] as const).forEach(([a, len], j) => {
    const bx = x + Math.sin(a) * R, by = cy - Math.cos(a) * R + 6;
    paintShard(c, bx, by, len, 11, a * 1.2, CRYSTAL[j % CRYSTAL.length], 90 + j);
  });
}

// ------------------------------------------------------------------ the scenes
/**
 * `t` in seconds (0 and `build` 1 for a still picture), `build` 0 → 1 while the solids assemble
 * when a level opens, `lite` = battery saver (fewer triangles).
 */
export function drawLowPoly(c: C, deco: string, t: number, build: number, lite: boolean) {
  const S = sphere(lite);
  switch (deco) {
    case 'moon':
      // the Earth seen from the Moon, turning once every half minute, its axis tilted like the real one
      cachedSolid(c, 'earth', { mesh: S, x: 1050, y: 150, r: 66, color: earthColor, spin: 2.2 + t * 0.21, tilt: 0.41, lean: 0.18, build, shade: 0.8 }, t);
      break;
    case 'jupiter':
      // the giant spins fast (a Jupiter day is under ten hours): its bands and the red spot go by
      cachedSolid(c, 'jupiter', { mesh: S, x: 1010, y: 210, r: 250, color: jupiterColor, spin: 0.4 + t * 0.12, tilt: 0.05, lean: 0.06, build, shade: 0.85, facet: 0.06, outline: 'rgba(45,35,71,.65)' }, t);
      break;
    case 'mars': {
      // its two little potato-shaped moons, Phobos and Deimos, tumbling
      const ph = mesh('phobos', () => rock(1, 3, 0.34)), de = mesh('deimos', () => rock(1, 11, 0.28));
      drawSolid(c, { mesh: ph, x: 760, y: 96, r: 24, color: rockColor('#8f7466', '#6f574c'), spin: t * 0.5, tilt: 0.6, lean: 0.4 + t * 0.17, build, shade: 0.75, facet: 0.12, outline: null });
      drawSolid(c, { mesh: de, x: 905, y: 176, r: 13, color: rockColor('#9b8174', '#7a6156'), spin: 1 + t * 0.32, tilt: -0.4, lean: 0.2 + t * 0.11, build, shade: 0.75, facet: 0.12, outline: null });
      break;
    }
    case 'orbit':
      cachedSolid(c, 'moon', { mesh: S, x: 990, y: 140, r: 38, color: moonColor, spin: 1 + t * 0.06, tilt: 0.1, lean: 0.1, build, shade: 0.85 }, t);
      break;
    case 'space': {
      // the Observatory's ringed planet: back half of the ring, the planet, front half
      const x = 210, y = 170, r = 50;
      ring(c, x, y, r, false);
      cachedSolid(c, 'ringed', { mesh: S, x, y, r, color: ringedColor, spin: t * 0.16, tilt: 0.35, lean: 0.24, build, shade: 0.8 }, t);
      if (build >= 1) ring(c, x, y, r, true);
      break;
    }
    case 'mine': {
      // the crystal that sings rises from its bed of crystals over the tunnel: it bobs, turns and
      // glows, and every time it sings the crystals on the walls answer, nearest first
      const x = 640, lift = Math.sin(t * 1.3), y = BED.y - 96 + lift * 6, pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
      if (build >= 0.6) {
        for (const cl of MINE_CLUSTERS) {
          const e = Math.max(0, Math.sin(t * 2.6 - Math.hypot(cl.x - x, cl.y - y) / 160)) ** 3;
          if (e < 0.02) continue;
          const k = Math.abs(cl.s), cy = cl.y - Math.sign(cl.s) * 40 * k;
          const g = c.createRadialGradient(cl.x, cy, 4, cl.x, cy, 110 * k);
          g.addColorStop(0, alpha(cl.col, 0.3 * e)); g.addColorStop(1, alpha(cl.col, 0));
          c.fillStyle = g; c.beginPath(); c.arc(cl.x, cy, 110 * k, 0, Math.PI * 2); c.fill();
          if (e > 0.6) { c.save(); c.globalAlpha = (e - 0.6) * 2.2; c.fillStyle = '#fff'; star(c, cl.x - 6 * k, cl.y - Math.sign(cl.s) * 80 * k, 8 * k, 2.6 * k, 4); c.fill(); c.restore(); }
        }
        // its light on the bed below: brighter when it comes down
        c.save(); c.globalAlpha = (0.3 + 0.25 * pulse) * (0.8 - lift * 0.2);
        const pool = c.createRadialGradient(x, BED.y - 6, 2, x, BED.y - 6, 70);
        pool.addColorStop(0, '#d7ceff'); pool.addColorStop(1, 'rgba(215,206,255,0)');
        c.fillStyle = pool; c.beginPath(); c.ellipse(x, BED.y - 6, 70, 20, 0, 0, Math.PI * 2); c.fill();
        c.restore();
        const g = c.createRadialGradient(x, y, 4, x, y, 92);
        g.addColorStop(0, alpha('#b8adff', 0.35 + pulse * 0.2)); g.addColorStop(1, alpha('#b8adff', 0));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 92, 0, Math.PI * 2); c.fill();
      }
      const cr = mesh('gem', () => gem(7, 1.45, 0.85, 0.22, 0.78));
      drawSolid(c, { mesh: cr, x, y, r: 44, color: (_p, i) => CRYSTAL[i % CRYSTAL.length], spin: t * 0.55, tilt: 0.14, lean: 0.22, build, shade: 0.6, edges: true, outline: crystalLine('#8e7dff'), line: 3 });
      if (build >= 1) {
        // a glint that travels up the crystal
        const gy = y + 30 - ((t * 0.7) % 1) * 80;
        c.save(); c.globalAlpha = 0.7 * pulse; c.fillStyle = '#fff';
        c.beginPath(); c.moveTo(x + 6, gy - 7); c.lineTo(x + 8, gy); c.lineTo(x + 6, gy + 7); c.lineTo(x + 4, gy); c.closePath(); c.fill();
        c.restore();
      }
      break;
    }
    case 'blueprint':
      // a geodesic solid on the drawing board: front edges solid, hidden ones dashed
      drawWire(c, mesh('wire', () => icosphere(0)), 590, 125, 62, t * 0.28, 0.3, 0.35, 'rgba(220,236,255,.3)');
      break;
  }
}

/** half of a planet's ring (the half behind it, or the half in front) */
function ring(c: C, x: number, y: number, r: number, front: boolean) {
  c.save(); c.translate(x, y); c.rotate(-0.35);
  const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2;
  c.lineWidth = 9; c.strokeStyle = '#ffe1b0';
  c.beginPath(); c.ellipse(0, 0, r * 1.8, r * 0.42, 0, a0, a1); c.stroke();
  c.lineWidth = 3; c.strokeStyle = 'rgba(45,35,71,.55)';
  c.beginPath(); c.ellipse(0, 0, r * 1.8 + 5, r * 0.42 + 5, 0, a0, a1); c.stroke();
  c.restore();
}
