import { describe, expect, it } from 'vitest';
import { placementValid } from '../src/core/geometry';
import { linkProblem, resolveLink, snapEnd } from '../src/core/links';
import type { Placement } from '../src/core/types';

describe('links (belts and cords) are only valid between suitable parts', () => {
  const motor: Placement = { t: 'motor', x: 300, y: 400 };
  const wheel: Placement = { t: 'wheel', x: 600, y: 400, w: 40 };
  const conveyor: Placement = { t: 'conveyor', x: 700, y: 700, w: 240 };
  const crate: Placement = { t: 'crate', x: 900, y: 300 };
  const plank: Placement = { t: 'plank', x: 900, y: 150, w: 200 };
  const all = [motor, wheel, conveyor, crate, plank];
  it('a belt needs a rotating part at both ends', () => {
    const ok: Placement = { t: 'belt', x: 300, y: 400, x2: 600, y2: 400 };
    expect(placementValid(ok, [...all, ok])).toBe(true);
    expect(resolveLink(ok, all)).toEqual({ a: motor, b: wheel, via: undefined });
    expect(linkProblem({ t: 'belt', x: 300, y: 400, x2: 900, y2: 300 }, all)).toBe('ends'); // a crate doesn't turn
    expect(linkProblem({ t: 'belt', x: 300, y: 400, x2: 1100, y2: 100 }, all)).toBe('ends'); // nothing there
    expect(linkProblem({ t: 'belt', x: 300, y: 400, x2: 310, y2: 400 }, all)).toBe('same');
    expect(linkProblem({ t: 'belt', x: 300, y: 400, x2: 593, y2: 700 }, all)).toBeNull();
  });
  it('belt wheels that overlap are refused', () => {
    const w2: Placement = { t: 'wheel', x: 360, y: 400, w: 30 };
    expect(linkProblem({ t: 'belt', x: 300, y: 400, x2: 360, y2: 400 }, [motor, w2])).toBe('close');
  });
  it('a cord ties a moving object to a structure or another object, never two fixed things', () => {
    expect(linkProblem({ t: 'cord', x: 900, y: 300, x2: 900, y2: 150 }, all)).toBeNull();
    expect(linkProblem({ t: 'cord', x: 300, y: 400, x2: 900, y2: 150 }, all)).toBe('still');
    expect(linkProblem({ t: 'cord', x: 900, y: 300, px: 600, py: 400, x2: 300, y2: 400 }, all)).toBeNull();
    expect(linkProblem({ t: 'cord', x: 900, y: 300, px: 700, py: 700, x2: 300, y2: 400 }, all)).toBe('ends'); // it only runs over wheels
  });
  it('ends snap to the centre of moving parts and onto the surface of structures', () => {
    expect(snapEnd('cord', crate, { x: 910, y: 290 })).toEqual({ x: 900, y: 300 });
    expect(snapEnd('cord', plank, { x: 950, y: 120 })).toEqual({ x: 950, y: 143 });
    expect(snapEnd('belt', conveyor, { x: 800, y: 700 })).toEqual({ x: 807, y: 700 });
  });
  it('links never block other parts', () => {
    const belt: Placement = { t: 'belt', x: 300, y: 400, x2: 600, y2: 400 };
    expect(placementValid({ t: 'ball', x: 450, y: 400 }, [...all, belt])).toBe(true);
  });
});
