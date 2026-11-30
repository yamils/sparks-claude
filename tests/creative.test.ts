import { describe, expect, it } from 'vitest';
import { angleGap, isOtherWay } from '../src/core/creative';
import { LEVELS } from '../src/levels';
import type { Placement } from '../src/core/types';

const plank = (x: number, y: number, a = 0, w = 200): Placement => ({ t: 'plank', x, y, a, w });

describe('"¡Otra forma!" (a solution different from the reference)', () => {
  it('the reference solution itself is not another way, for every level', () => {
    for (const l of LEVELS) if (l.solution?.length) expect(isOtherWay(l.solution.map((p) => ({ ...p })), l.solution), l.id).toBe(false);
  });
  it('small nudges are the same solution', () => {
    const ref = [plank(280, 280, 30)];
    expect(isOtherWay([plank(330, 300, 45)], ref)).toBe(false);
    expect(isOtherWay([plank(280, 280, 210)], ref)).toBe(false); // a plank turned half a turn is the same plank
  });
  it('same part far away, or turned a lot, is another way', () => {
    const ref = [plank(280, 280, 30)];
    expect(isOtherWay([plank(480, 300, 30)], ref)).toBe(true);
    expect(isOtherWay([plank(280, 280, 100)], ref)).toBe(true);
  });
  it('different kinds of parts is another way', () => {
    expect(isOtherWay([{ t: 'trampoline', x: 280, y: 280 }], [plank(280, 280, 30)])).toBe(true);
    expect(isOtherWay([plank(280, 280, 30), { t: 'fan', x: 100, y: 100 }], [plank(280, 280, 30)])).toBe(true);
  });
  it('an extra part of the same kind does not count, but moving half the layout does', () => {
    const ref = [plank(200, 300, 20), plank(800, 500, 340)];
    expect(isOtherWay([...ref, plank(600, 200)], ref)).toBe(false);
    expect(isOtherWay([plank(200, 300, 20), plank(500, 650, 340)], ref)).toBe(true);
    expect(isOtherWay([plank(800, 500, 340), plank(200, 300, 20)], ref)).toBe(false); // order doesn't matter
  });
  it('no reference or nothing placed: no medal', () => {
    expect(isOtherWay([plank(1, 1)], undefined)).toBe(false);
    expect(isOtherWay([], [plank(1, 1)])).toBe(false);
  });
  it('angles wrap around', () => {
    expect(angleGap('fan', 350, 10)).toBe(20);
    expect(angleGap('plank', 5, 175)).toBe(10);
  });
});
