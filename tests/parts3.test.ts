// The friction, energy and swing parts: ice, the rough rug, the curved half-pipe, the funnel and
// the pendulum. Each test checks the physics idea the part teaches, not just that it exists.
import { describe, expect, it } from 'vitest';
import { CATALOG, FUNNEL, HALFPIPE, TOOLBOX_ORDER, halfpipePoint } from '../src/core/catalog';
import { placementValid } from '../src/core/geometry';
import { linkEligible } from '../src/core/links';
import { Simulation } from '../src/core/simulation';
import { decodeLevel, encodeLevel } from '../src/share';
import type { PartType, Placement } from '../src/core/types';

const SPS = 120;
const NEW: PartType[] = ['ice', 'mat', 'halfpipe', 'funnel', 'pendulum'];
const run = (parts: Placement[], sec: number, each: (s: Simulation) => void = () => {}) => {
  const s = new Simulation({ parts, goals: [] });
  for (let i = 0; i < sec * SPS; i++) { s.step(); each(s); }
  return s;
};
const body = (s: Simulation, t: PartType) => s.parts.find((p) => p.type === t)!.main;

describe('friction, energy and swing parts: catalogue', () => {
  it('names, a fact in the 5 languages and a toolbox slot', () => {
    for (const t of NEW) {
      const m = CATALOG[t];
      for (const txt of [m.name, m.short, m.fact]) for (const l of ['es', 'en', 'pt', 'fr', 'it'] as const) expect(txt[l]?.length, `${t} ${l}`).toBeGreaterThan(2);
      expect(TOOLBOX_ORDER).toContain(t);
    }
    expect(new Set(TOOLBOX_ORDER).size).toBe(TOOLBOX_ORDER.length);
  });
  it('fit on an empty board and not on a wall; a shared level keeps them', () => {
    for (const t of NEW) {
      const p: Placement = { t, x: 640, y: 400, w: CATALOG[t].resizable?.def };
      expect(placementValid(p, [p]), t).toBe(true);
      expect(placementValid(p, [{ t: 'wall', x: 640, y: 400, w: 200 }, p]), t).toBe(false);
    }
    const parts: Placement[] = NEW.map((t, i) => ({ t, x: 150 + i * 240, y: 300, w: CATALOG[t].resizable?.def, a: t === 'pendulum' ? 45 : undefined }));
    const back = decodeLevel(encodeLevel({ id: 'c1', name: '', goals: [], parts, inventory: { ice: 1, mat: 1 }, updated: 0 }))!;
    expect(back.parts.map((p) => [p.t, p.w ?? null, p.a ?? null])).toEqual(parts.map((p) => [p.t, p.w ?? null, p.a ?? null]));
    expect(back.inventory).toEqual({ ice: 1, mat: 1 });
  });
  it('a cord is never tied to the pendulum (it would tangle its rod)', () => {
    expect(linkEligible('cord', { t: 'pendulum', x: 0, y: 0 })).toBe(false);
  });
});

describe('ice and the rough rug: friction', () => {
  // a crate on a gentle 15° slope: wood holds it, ice lets it slide away
  const slope = (t: PartType) => run([{ t, x: 640, y: 500, w: 480, a: 15 }, { t: 'crate', x: 520, y: 500 - 120 * Math.tan(15 * Math.PI / 180) - 38, a: 15 }], 2);
  it('a crate stays on a wooden ramp and slides down an icy one', () => {
    expect(body(slope('plank'), 'crate').position.x).toBeLessThan(560);
    expect(body(slope('ice'), 'crate').position.x).toBeGreaterThan(760);
  });
  // a ball rolls off a ramp onto a long floor of each kind
  const roll = (t: PartType) => run([{ t: 'plank', x: 300, y: 520, w: 240, a: 30 }, { t, x: 610, y: 590, w: 400 }, { t: 'ball', x: 220, y: 440 }], 4);
  it('a rolling ball crosses wood and ice, and the rug stops it', () => {
    expect(body(roll('plank'), 'ball').position.x).toBeGreaterThan(1000);
    expect(body(roll('ice'), 'ball').position.x).toBeGreaterThan(1000);
    const onRug = run([{ t: 'plank', x: 300, y: 520, w: 240, a: 30 }, { t: 'mat', x: 610, y: 590, w: 400 }, { t: 'ball', x: 220, y: 440 }], 4);
    const b = body(onRug, 'ball');
    expect(b.position.x).toBeGreaterThan(420);
    expect(b.position.x).toBeLessThan(800);
    expect(Math.abs(b.velocity.x)).toBeLessThan(0.2);
  });
});

describe('curved half-pipe: height turns into speed and back', () => {
  for (const t of ['ball', 'steelball'] as const) {
    it(`a ${t} let go high on one side climbs almost as high on the other, and a bit less every swing`, () => {
      const q = halfpipePoint(-62, HALFPIPE.r - 24);
      const start = 600 + q.y, bottom = 600 + HALFPIPE.cy + HALFPIPE.r;
      let top = Infinity, late = 0;
      run([{ t: 'halfpipe', x: 640, y: 600 }, { t, x: 640 + q.x, y: start }], 10, (s) => {
        const b = body(s, t);
        if (b.position.x > 680 && s.steps < 2 * SPS) top = Math.min(top, b.position.y);
        if (s.steps > 9 * SPS) late = Math.max(late, bottom - b.position.y);
      });
      // the first climb gets back at least 80 % of the drop
      expect((bottom - top) / (bottom - start)).toBeGreaterThan(0.8);
      // and it never climbs higher than it started (no free energy)
      expect(top).toBeGreaterThan(start - 2);
      // rubbing a little every swing, it climbs less and less
      expect(late).toBeLessThan((bottom - start) * 0.75);
    });
  }
});

describe('funnel: wherever it falls, it comes out in the same spot', () => {
  for (const t of ['ball', 'steelball', 'crate'] as const) {
    it(`a ${t} dropped anywhere over the mouth leaves through the spout, straight down`, () => {
      for (const dx of [-62, -25, 0, 25, 62]) {
        let exit = NaN;
        const s = run([{ t: 'funnel', x: 640, y: 400 }, { t, x: 640 + dx, y: 250 }], 4, (s) => { const b = body(s, t); if (Number.isNaN(exit) && b.position.y > 400 + FUNNEL.h / 2 + 20) exit = b.position.x; });
        expect(Math.abs(exit - 640), `${t} ${dx}`).toBeLessThan(20);
        expect(Math.abs(body(s, t).position.x - 640), `${t} ${dx} lands`).toBeLessThan(30);
      }
    });
  }
});

describe('pendulum: the same rhythm, high or low', () => {
  const period = (a: number, w = 180) => {
    const cross: number[] = []; let prev = 0;
    run([{ t: 'pendulum', x: 640, y: 200, w, a }], 8, (s) => { const dx = body(s, 'pendulum').position.x - 640; if ((prev < 0 && dx >= 0) || (prev > 0 && dx <= 0)) cross.push(s.steps / SPS); prev = dx; });
    return ((cross[4] - cross[0]) / 4) * 2;
  };
  it('let go at 20° or at 45°, it takes about the same time to swing (and a longer rod is slower)', () => {
    const lo = period(20), hi = period(45);
    expect(Math.abs(hi - lo) / lo).toBeLessThan(0.06);
    expect(period(30, 300)).toBeGreaterThan(period(30, 100) * 1.4);
  });
  it('keeps its rod length and keeps swinging (it barely loses energy)', () => {
    let maxX = 0;
    const s = run([{ t: 'pendulum', x: 640, y: 200, w: 180, a: 45 }], 8, (s) => { if (s.steps > 5 * SPS) maxX = Math.max(maxX, body(s, 'pendulum').position.x - 640); });
    const b = body(s, 'pendulum');
    expect(Math.hypot(b.position.x - 640, b.position.y - 200)).toBeCloseTo(180, 0);
    expect(maxX).toBeGreaterThan(180 * Math.sin(45 * Math.PI / 180) * 0.75);
  });
  it('at the bottom of its swing it knocks a ball away', () => {
    // the ball waits on a shelf, right where the weight passes
    const s = run([{ t: 'pendulum', x: 640, y: 300, w: 180, a: 60 }, { t: 'plank', x: 780, y: 520, w: 200 }, { t: 'ball', x: 700, y: 489 }], 3);
    expect(body(s, 'ball').position.x).toBeGreaterThan(850);
  });
});
