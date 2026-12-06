import { describe, expect, it } from 'vitest';
import { decodeLevel, encodeLevel } from '../src/share';
import { isNameCode, levelName } from '../src/levelNames';
import type { CustomLevel } from '../src/core/types';

const lv: CustomLevel = {
  id: 'x', name: 'n:3-7', goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
  parts: [{ t: 'ball', x: 100, y: 100, lock: true }, { t: 'plank', x: 300, y: 400, a: 30, w: 240, lock: true }, { t: 'fan', x: 50, y: 700, f: true, off: true, lock: true },
    { t: 'motor', x: 300, y: 600, lock: true }, { t: 'wheel', x: 600, y: 600, w: 40, lock: true }, { t: 'belt', x: 300, y: 600, x2: 600, y2: 600, lock: true },
    { t: 'crate', x: 500, y: 300, lock: true }, { t: 'cord', x: 500, y: 300, px: 600, py: 600, x2: 300, y2: 400, lock: true },
    { t: 'battery', x: 100, y: 740, lock: true }, { t: 'switch', x: 300, y: 758, f: true, lock: true }, { t: 'generator', x: 800, y: 400, lock: true },
    { t: 'windmill', x: 1000, y: 300, lock: true }, { t: 'cable', x: 100, y: 740, x2: 300, y2: 764, lock: true }],
  inventory: { plank: 2, trampoline: 1 }, gravity: 0.17, updated: 0,
};

describe('share codes', () => {
  // names are made of the game's own words: what a child types never travels
  it('never shares a typed name, only one made of the game words', () => {
    const typed = decodeLevel(encodeLevel({ ...lv, name: 'Mi casa es Calle Falsa 123' }))!;
    expect(isNameCode(typed.name)).toBe(true);
    expect(typed.name).not.toContain('Falsa');
    // a code made elsewhere with a typed name: replaced too
    const raw = JSON.parse(atob(encodeLevel(lv).slice('CHISPA1:'.length).replace(/-/g, '+').replace(/_/g, '/')));
    raw.n = 'hola, soy un desconocido';
    const forged = 'CHISPA1:' + btoa(unescape(encodeURIComponent(JSON.stringify(raw)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(isNameCode(decodeLevel(forged)!.name)).toBe(true);
  });
  it('shows a name in each language', () => {
    expect(levelName('n:3-7', 'es')).toBe('🎢 Montaña rusa del trueno');
    expect(levelName('n:3-7', 'en')).toBe('🎢 Thunder Roller Coaster');
    expect(levelName('n:0-0', 'fr')).toBe('🚀 Fusée des sauts');
  });
  it('round-trips a level', () => {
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
