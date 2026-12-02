import { describe, expect, it } from 'vitest';
import { MIN_H, MIN_W, layoutWidth } from '../src/ui/viewport';

describe('small-phone layout width', () => {
  it('leaves screens of the tested size alone', () => {
    expect(layoutWidth(740, 360)).toBe(0);
    expect(layoutWidth(915, 412)).toBe(0);
    expect(layoutWidth(1280, 800)).toBe(0);
  });
  it('never scales portrait (the game asks to rotate there)', () => {
    expect(layoutWidth(360, 640)).toBe(0);
  });
  it('lays small or short screens out at least at the tested size, keeping their shape', () => {
    for (const [w, h] of [[640, 300], [568, 280], [667, 330], [740, 300], [800, 340]]) {
      const L = layoutWidth(w, h);
      expect(L).toBeGreaterThanOrEqual(MIN_W);
      expect(L * (h / w)).toBeGreaterThanOrEqual(MIN_H - 0.5);
    }
  });
});
