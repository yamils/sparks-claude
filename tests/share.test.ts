import { describe, expect, it } from 'vitest';
import { decodeLevel, encodeLevel } from '../src/share';
import type { CustomLevel } from '../src/core/types';

const lv: CustomLevel = {
  id: 'x', name: 'Mi máquina ñandú 🚀', goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
  parts: [{ t: 'ball', x: 100, y: 100, lock: true }, { t: 'plank', x: 300, y: 400, a: 30, w: 240, lock: true }, { t: 'fan', x: 50, y: 700, f: true, off: true, lock: true }],
  inventory: { plank: 2, trampoline: 1 }, gravity: 0.17, updated: 0,
};

describe('share codes', () => {
  it('round-trips a level, including unicode names', () => {
    const back = decodeLevel(encodeLevel(lv))!;
    expect(back.name).toBe(lv.name);
    expect(back.goals).toEqual(lv.goals);
    expect(back.parts).toEqual(lv.parts);
    expect(back.inventory).toEqual(lv.inventory);
    expect(back.gravity).toBeCloseTo(0.17);
  });
  it('rejects garbage and hostile input', () => {
    expect(decodeLevel('hola')).toBeNull();
    expect(decodeLevel('CHISPA1:!!!')).toBeNull();
    const evil = 'CHISPA1:' + btoa(JSON.stringify({ n: 'x', g: [], p: [{ t: '__proto__', x: 1, y: 1 }] }));
    expect(decodeLevel(evil)).toBeNull();
  });
});
