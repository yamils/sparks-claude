import { afterEach, describe, expect, it } from 'vitest';
import { exportBackup, load, notePartsUsed, readBackup, setDeviceSetting, deviceSettings, store } from '../src/storage';
import { siblingLine, siblingLineFor, siblingsFor } from '../src/siblings';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const g = globalThis as any;
const device = (saves: Record<string, object>, extra: Record<string, string> = {}) => {
  g.localStorage = mem({
    'chispa.players.v1': JSON.stringify({ current: 'p1', ids: Object.keys(saves) }),
    ...Object.fromEntries(Object.entries(saves).map(([id, s]) => [`chispa.save.v1:${id}`, JSON.stringify({ lang: 'es', ...s })])),
    ...extra,
  });
  load();
};
afterEach(() => { delete g.localStorage; });

describe('sibling comparison line (always friendly)', () => {
  const me = { name: 'Clara', solved: true, parts: 2 };
  it('says nothing when nobody else solved the level', () => {
    expect(siblingLine(me, [])).toBe(null);
    expect(siblingLine(me, [{ name: 'Beni', solved: false, parts: undefined }])).toBe(null);
  });
  it('compares part counts with positive words in every direction', () => {
    expect(siblingLine(me, [{ name: 'Benicio', solved: true, parts: 3 }])).toBe('Benicio lo resolvió con 3 piezas · Vos con 2 🏅');
    expect(siblingLine(me, [{ name: 'Benicio', solved: true, parts: 2 }])).toMatch(/igual que vos/);
    const fewer = siblingLine(me, [{ name: 'Benicio', solved: true, parts: 1 }])!;
    expect(fewer).toMatch(/comparen/);
    for (const line of [fewer, siblingLine(me, [{ name: 'B', solved: true, parts: 3 }])!]) expect(line).not.toMatch(/perdi|ganó más|mejor que|peor|ranking/i);
  });
  it('without part counts it invites them to ask each other', () => {
    expect(siblingLine({ name: 'Clara', solved: true }, [{ name: 'Benicio', solved: true }])).toBe('Benicio también lo ganó: ¡pregúntenle cómo lo hizo! 💬');
    expect(siblingLine({ name: 'Clara', solved: true }, [{ name: 'Beni', solved: true }, { name: 'Juli', solved: true }])).toMatch(/^Beni y Juli también lo ganaron/);
  });
  it('a level I have not solved yet: the sibling is someone to ask, and the card stays short', () => {
    expect(siblingLine({ name: 'Clara', solved: false }, [{ name: 'Beni', solved: true, parts: 4 }])).toMatch(/^Beni ya lo ganó/);
    expect(siblingLine({ name: 'Clara', solved: false }, [{ name: 'Beni', solved: true, parts: 4 }], true)).toBe('👫 Beni: 4 piezas');
    expect(siblingLine({ name: 'Clara', solved: false }, [{ name: 'Beni', solved: true }], true)).toBe('👫 Beni ya lo ganó');
  });
  it('only mentions siblings who solved it, never the others', () => {
    const line = siblingLine(me, [{ name: 'Beni', solved: true, parts: 3 }, { name: 'Juli', solved: false }])!;
    expect(line).not.toMatch(/Juli/);
  });
});

describe('reading the other players on this device', () => {
  const two = { p1: { profile: { name: 'Clara' }, stars: { 'w1-1': 3 }, parts: { 'w1-1': 2 } }, p2: { profile: { name: 'Benicio' }, stars: { 'w1-1': 2, 'w1-2': 1 }, parts: { 'w1-1': 3 } } };
  it('is off by default: nothing is read or shown', () => {
    device(two);
    expect(deviceSettings().siblings).toBe(false);
    expect(siblingsFor('w1-1')).toEqual([]);
    expect(siblingLineFor('w1-1')).toBe(null);
  });
  it('when a grown-up turns it on, the line uses the other save', () => {
    device(two);
    setDeviceSetting('siblings', true);
    expect(siblingLineFor('w1-1')).toBe('Benicio lo resolvió con 3 piezas · Vos con 2 🏅');
    expect(siblingLineFor('w1-2', true)).toBe('👫 Benicio ya lo ganó');
    expect(siblingLineFor('w1-3')).toBe(null);
  });
  it('one player alone: nothing', () => {
    device({ p1: two.p1 }, { 'chispa.device.v1': JSON.stringify({ siblings: true }) });
    expect(siblingLineFor('w1-1')).toBe(null);
  });
});

describe('parts used per level', () => {
  it('keeps the fewest parts of any winning run', () => {
    device({ p1: {} });
    notePartsUsed('w1-1', 4);
    notePartsUsed('w1-1', 6);
    notePartsUsed('w1-1', 3);
    expect(store().parts['w1-1']).toBe(3);
    notePartsUsed('w1-2', -1);
    expect(store().parts['w1-2']).toBeUndefined();
  });
  it('old saves get an empty record, and junk values are dropped', () => {
    device({ p1: {} });
    expect(store().parts).toEqual({});
    device({ p1: { parts: { a: 2, b: 'x', c: -3, d: 1.5 } } });
    expect(store().parts).toEqual({ a: 2 });
  });
  it('travels in backups, sanitized on the way in', () => {
    device({ p1: { profile: { name: 'Clara' }, parts: { 'w1-1': 2 } } });
    const file = exportBackup();
    const back = readBackup(JSON.stringify(file));
    expect(back.ok && back.backup.players[0].data.parts).toEqual({ 'w1-1': 2 });
    (file.players[0].save as any).parts = 'nope';
    const bad = readBackup(JSON.stringify(file));
    expect(bad.ok && bad.backup.players[0].data.parts).toEqual({});
  });
});
