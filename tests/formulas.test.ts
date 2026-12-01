import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { FORMULAS } from '../src/levels/formulas';

describe('formulas for grown-ups', () => {
  it('only name real levels', () => {
    const ids = new Set(LEVELS.map((l) => l.id));
    for (const id of Object.keys(FORMULAS)) expect(ids.has(id), id).toBe(true);
  });
  it('cover almost every level (design/system levels may have none)', () => {
    const missing = LEVELS.filter((l) => !FORMULAS[l.id]).map((l) => l.id);
    expect(missing.length, missing.join(',')).toBeLessThanOrEqual(6);
  });
  it('read in all three languages', () => {
    for (const [id, f] of Object.entries(FORMULAS)) {
      expect(f.f.trim(), id).not.toBe('');
      expect(f.say.es.trim(), id).not.toBe('');
      expect(f.say.en.trim(), id).not.toBe('');
      expect(f.say.pt?.trim(), id).toBeTruthy();
    }
  });
});
