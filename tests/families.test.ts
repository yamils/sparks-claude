import { afterEach, describe, expect, it } from 'vitest';
import { classGroup, deviceSettings, exportBackup, load, nextClassTurn, readBackup, setDeviceSetting } from '../src/storage';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const saveWith = (extra: object) => mem({ 'chispa.players.v1': JSON.stringify({ current: 'p1', ids: ['p1'] }), 'chispa.save.v1:p1': JSON.stringify({ lang: 'es', ...extra }) });
afterEach(() => { delete (globalThis as any).localStorage; });

describe('"¿Te gustó este mundo?" in the save data', () => {
  it('keeps only 1, 2 or 3 per world', () => {
    (globalThis as any).localStorage = saveWith({ ratings: { 1: 3, 2: 9, 3: 'x', 4: 1 } });
    expect(load().ratings).toEqual({ 1: 3, 4: 1 });
  });
  it('travels in a backup', () => {
    (globalThis as any).localStorage = saveWith({ ratings: { 2: 2 } });
    load();
    const r = readBackup(JSON.stringify(exportBackup()));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.backup.players[0].data.ratings).toEqual({ 2: 2 });
  });
});

describe('classroom mode', () => {
  it('takes turns among the groups', () => {
    (globalThis as any).localStorage = saveWith({ classroom: { groups: 3, turn: 2 } });
    load();
    expect(classGroup()).toBe(3);
    nextClassTurn();
    expect(classGroup()).toBe(1);
  });
  it('is off for a broken value', () => {
    for (const bad of [{ groups: 9, turn: 0 }, { groups: 3, turn: 3 }, { groups: 1, turn: 0 }, 'yes']) {
      (globalThis as any).localStorage = saveWith({ classroom: bad });
      expect(load().classroom, JSON.stringify(bad)).toBeUndefined();
    }
  });
});

describe('the backup reminder dates (device settings)', () => {
  it('are kept, and broken ones ignored', () => {
    (globalThis as any).localStorage = mem({ 'chispa.device.v1': JSON.stringify({ siblings: true, backupAt: 5, backupAskAt: 'x' }) });
    expect(deviceSettings()).toEqual({ siblings: true, backupAt: 5, backupAskAt: undefined });
    setDeviceSetting('backupAskAt', 7);
    expect(deviceSettings().backupAskAt).toBe(7);
    expect(deviceSettings().siblings).toBe(true);
  });
});
