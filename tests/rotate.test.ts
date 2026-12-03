import { describe, expect, it } from 'vitest';
import { isUpright } from '../src/ui/rotate';

const win = (w: number, h: number, touch = true) => ({ innerWidth: w, innerHeight: h, matchMedia: (q: string) => ({ matches: touch && q.includes('coarse') }) });

describe('"turn your phone" card', () => {
  it('shows on upright touch screens of any size (phones, big phones, tablets)', () => {
    expect(isUpright(win(390, 844))).toBe(true);
    expect(isUpright(win(980, 1800))).toBe(true); // "desktop site" mode on a phone
    expect(isUpright(win(820, 1180))).toBe(true); // tablet
  });
  it('not in landscape, and never on computers with a mouse', () => {
    expect(isUpright(win(844, 390))).toBe(false);
    expect(isUpright(win(600, 900, false))).toBe(false);
  });
});
