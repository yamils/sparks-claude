import { describe, expect, it } from 'vitest';
import { decodeLevel, encodeLevel } from '../src/share';
import type { CustomLevel } from '../src/core/types';

const lv: CustomLevel = {
  id: 'x', name: 'Mi máquina ñandú 🚀', goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
  parts: [{ t: 'ball', x: 100, y: 100, lock: true }, { t: 'plank', x: 300, y: 400, a: 30, w: 240, lock: true }, { t: 'fan', x: 50, y: 700, f: true, off: true, lock: true },
    { t: 'motor', x: 300, y: 600, lock: true }, { t: 'wheel', x: 600, y: 600, w: 40, lock: true }, { t: 'belt', x: 300, y: 600, x2: 600, y2: 600, lock: true },
    { t: 'crate', x: 500, y: 300, lock: true }, { t: 'cord', x: 500, y: 300, px: 600, py: 600, x2: 300, y2: 400, lock: true },
    { t: 'battery', x: 100, y: 740, lock: true }, { t: 'switch', x: 300, y: 758, f: true, lock: true }, { t: 'generator', x: 800, y: 400, lock: true },
    { t: 'windmill', x: 1000, y: 300, lock: true }, { t: 'cable', x: 100, y: 740, x2: 300, y2: 764, lock: true }],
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
    const halfBelt = 'CHISPA1:' + btoa(JSON.stringify({ n: 'x', g: [], p: [{ t: 'belt', x: 1, y: 1 }] }));
    expect(decodeLevel(halfBelt)).toBeNull();
    const halfCable = 'CHISPA1:' + btoa(JSON.stringify({ n: 'x', g: [], p: [{ t: 'cable', x: 1, y: 1, x2: 'a' }] }));
    expect(decodeLevel(halfCable)).toBeNull();
  });
});
