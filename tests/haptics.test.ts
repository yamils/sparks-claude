import { describe, expect, it } from 'vitest';
import { PATTERNS, buzz } from '../src/haptics';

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
