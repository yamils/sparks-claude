import { describe, expect, it } from 'vitest';
import { FEELS, PATTERNS, buzz, buzzFx, resetFelt } from '../src/haptics';

describe('haptics', () => {
  it('vibrates with the pattern of each event when enabled', () => {
    const got: (number | number[])[] = [];
    const nav = { vibrate: (p: number | number[]) => { got.push(p); return true; } };
    expect(buzz('pick', true, nav)).toBe(true);
    expect(buzz('link', true, nav)).toBe(true);
    expect(buzz('invalid', true, nav)).toBe(true);
    expect(got).toEqual([10, 15, [30, 60, 30]]);
  });
  it('does nothing when the setting is off or vibration is unsupported', () => {
    let n = 0;
    expect(buzz('win', false, { vibrate: () => { n++; return true; } })).toBe(false);
    expect(buzz('win', true, {})).toBe(false);
    expect(buzz('win', true, undefined)).toBe(false);
    expect(buzz('win', true, { vibrate: () => { throw new Error('blocked'); } })).toBe(false);
    expect(n).toBe(0);
  });
  it('keeps the short events short (≤ 15 ms) and invalid = two buzzes', () => {
    expect(PATTERNS.pick).toBe(10);
    expect(PATTERNS.drop).toBe(10);
    expect(PATTERNS.link).toBe(15);
    expect((PATTERNS.invalid as number[]).filter((_, i) => i % 2 === 0)).toHaveLength(2);
  });
});

describe('the running machine, felt', () => {
  const nav = () => { const calls: (number | number[])[] = []; return { calls, vibrate: (p: number | number[]) => { calls.push(p); return true; } }; };
  it('each material feels its own way; weak bumps are not felt', () => {
    resetFelt();
    const n = nav();
    expect(buzzFx({ kind: 'hit', x: 0, y: 0, power: 2, material: 'steel' }, true, 1000, n)).toBe(false);
    expect(buzzFx({ kind: 'hit', x: 0, y: 0, power: 6, material: 'steel' }, true, 1000, n)).toBe(true);
    expect(buzzFx({ kind: 'hit', x: 0, y: 0, power: 6, material: 'wood' }, true, 2000, n)).toBe(true);
    expect(n.calls).toEqual([FEELS.steel.web, FEELS.wood.web]);
    expect(FEELS.steel.web).not.toEqual(FEELS.wood.web);
  });
  it('never more than one every 90 ms, and nothing with vibration off', () => {
    resetFelt();
    const n = nav();
    expect(buzzFx({ kind: 'pop', x: 0, y: 0 }, true, 5000, n)).toBe(true);
    expect(buzzFx({ kind: 'boing', x: 0, y: 0 }, true, 5050, n)).toBe(false);
    expect(buzzFx({ kind: 'boing', x: 0, y: 0 }, true, 5100, n)).toBe(true);
    expect(buzzFx({ kind: 'boing', x: 0, y: 0 }, false, 9000, n)).toBe(false);
    expect(buzzFx({ kind: 'spark', x: 0, y: 0 }, true, 9999, n)).toBe(false);
  });
});
