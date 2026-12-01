import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  BACKUP_APP, BACKUP_MAX_BYTES, CONTENT_VERSION, applyBackup, backupFileName, decodeBackupCode, encodeBackupCode,
  exportBackup, listPlayers, load, readBackup, store, switchPlayer,
} from '../src/storage';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const device = (players: Record<string, object>, current = Object.keys(players)[0]) => {
  const init: Record<string, string> = { 'chispa.players.v1': JSON.stringify({ current, ids: Object.keys(players) }) };
  for (const [id, s] of Object.entries(players)) init[`chispa.save.v1:${id}`] = JSON.stringify(s);
  const ls = mem(init);
  (globalThis as any).localStorage = ls;
  load();
  return ls;
};
const clara = { lang: 'es', contentV: 2, prefsV: 3, tutorialDone: true, profile: { name: 'Clara', onboarded: true }, stars: { 'w1-1': 3, 'w1-4': 2 }, achievements: { first: 1 }, owned: { 'hat:cap': true }, spent: 4 };
const tomas = { lang: 'es', contentV: 2, prefsV: 3, tutorialDone: true, profile: { name: 'Tomás', onboarded: true }, stars: { 'w1-1': 1 } };
const ok = (text: string) => { const r = readBackup(text); if (!r.ok) throw new Error(r.error); return r.backup; };

describe('backup export / import', () => {
  afterEach(() => { delete (globalThis as any).localStorage; });

  it('exports a header and every player', () => {
    device({ p1: clara, p2: tomas });
    const b = exportBackup();
    expect(b.app).toBe(BACKUP_APP);
    expect(b.format).toBe(1);
    expect(b.contentV).toBe(CONTENT_VERSION);
    expect(new Date(b.created).toString()).not.toBe('Invalid Date');
    expect(b.players.map((p) => p.id)).toEqual(['p1', 'p2']);
    expect(b.current).toBe('p1');
  });

  it('round trips one player into a cleared device', () => {
    device({ p1: clara, p2: tomas });
    const text = JSON.stringify(exportBackup(['p1']));
    const b = ok(text);
    expect(b.players).toHaveLength(1);
    expect(b.players[0]).toMatchObject({ id: 'p1', name: 'Clara', stars: 5, badges: 1 });
    device({}); // browser data cleared: load() creates an empty player 1
    applyBackup(b, 'replace');
    expect(store().profile.name).toBe('Clara');
    expect(store().stars).toEqual({ 'w1-1': 3, 'w1-4': 2 });
    expect(store().owned['hat:cap']).toBe(true);
    expect(store().spent).toBe(4);
    expect(listPlayers()).toHaveLength(1);
  });

  it('round trips several players, keeping who was playing', () => {
    device({ p1: clara, p2: tomas }, 'p2');
    const b = ok(JSON.stringify(exportBackup()));
    const ls = device({ p1: { lang: 'en', profile: { name: 'Other', onboarded: true } } });
    applyBackup(b, 'replace');
    expect(listPlayers().map((p) => [p.id, p.name, p.stars])).toEqual([['p1', 'Clara', 5], ['p2', 'Tomás', 1]]);
    expect(store().profile.name).toBe('Tomás');
    expect(JSON.parse(ls.m.get('chispa.players.v1')!)).toEqual({ current: 'p2', ids: ['p1', 'p2'] });
  });

  it('merge adds players next to the current ones, renaming on id and name clash', () => {
    device({ p1: clara, p2: tomas });
    const b = ok(JSON.stringify(exportBackup()));
    const ls = device({ p1: { ...clara, stars: {} } });
    const ids = applyBackup(b, 'merge');
    expect(ids).toEqual(['p2', 'p3']);
    const list = listPlayers();
    expect(list.map((p) => [p.id, p.name, p.stars])).toEqual([['p1', 'Clara', 0], ['p2', 'Clara 2', 5], ['p3', 'Tomás', 1]]);
    expect(list.find((p) => p.current)!.id).toBe('p1'); // still the same player playing
    expect(ls.m.has('chispa.save.v1:p3')).toBe(true);
    switchPlayer('p2');
    expect(store().stars['w1-1']).toBe(3);
  });

  it('replace removes the players that were on the device', () => {
    device({ p1: clara });
    const b = ok(JSON.stringify(exportBackup()));
    const ls = device({ p1: tomas, p7: tomas });
    applyBackup(b, 'replace');
    expect(ls.m.has('chispa.save.v1:p7')).toBe(false);
    expect(listPlayers().map((p) => p.name)).toEqual(['Clara']);
  });

  it('migrates legacy saves without contentV / prefsV / owned', () => {
    device({ p1: clara });
    const legacy = { app: BACKUP_APP, format: 1, players: [{ id: 'p1', save: { lang: 'es', sound: false, voice: true, profile: { name: 'Ana', onboarded: true }, stars: { 'w1-1': 2 }, look: { color: 'blue', hat: 'cap' } } }] };
    const b = ok(JSON.stringify(legacy));
    const d = b.players[0].data;
    expect(d.contentV).toBe(1);
    expect(d.prefsV).toBe(3);
    expect(d.sound).toBe(true);
    expect(d.voice).toBe(false);
    expect(d.tutorialDone).toBe(true);
    expect(d.owned).toEqual({ 'color:blue': true, 'hat:cap': true });
    expect(b.contentV).toBe(1);
  });

  it('rejects malformed and foreign input without throwing', () => {
    expect(readBackup('')).toEqual({ ok: false, error: 'empty' });
    expect(readBackup('{not json')).toEqual({ ok: false, error: 'notJson' });
    expect(readBackup('[1,2]')).toEqual({ ok: false, error: 'foreign' });
    expect(readBackup('null')).toEqual({ ok: false, error: 'foreign' });
    expect(readBackup(JSON.stringify({ app: 'other-game', format: 1, players: [] }))).toEqual({ ok: false, error: 'foreign' });
    expect(readBackup(JSON.stringify({ app: BACKUP_APP, format: 99, players: [] }))).toEqual({ ok: false, error: 'newer' });
    expect(readBackup(JSON.stringify({ app: BACKUP_APP, format: 1, players: 'x' }))).toEqual({ ok: false, error: 'foreign' });
    expect(readBackup(JSON.stringify({ app: BACKUP_APP, format: 1, players: [null, 3, { id: 'p1', save: 'x' }] }))).toEqual({ ok: false, error: 'noPlayers' });
    expect(readBackup('x'.repeat(BACKUP_MAX_BYTES + 1))).toEqual({ ok: false, error: 'tooBig' });
  });

  it('repairs broken fields and bad ids in a hand-edited backup', () => {
    const b = ok(JSON.stringify({ app: BACKUP_APP, format: 1, players: [
      { id: '../evil', save: { stars: 'lots', profile: { name: 7 }, custom: 'x', spent: 'free', achievements: [1] } },
      { id: 'p1', save: { stars: { a: 3, b: 99, c: 'x' } } },
      { id: 'p1', save: {} },
    ] }));
    expect(b.players.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(b.players[0].data.stars).toEqual({});
    expect(b.players[0].data.custom).toEqual([]);
    expect(b.players[0].data.spent).toBe(0);
    expect(b.players[0].name).toBe('');
    expect(b.players[1].data.stars).toEqual({ a: 3 });
  });

  it('keeps a valid age group and drops a made-up one', () => {
    const b = ok(JSON.stringify({ app: BACKUP_APP, format: 1, players: [
      { id: 'p1', save: { profile: { name: 'Mamá', onboarded: true, age: 'adult' } } },
      { id: 'p2', save: { profile: { name: 'Beni', onboarded: true, age: 'teen' } } },
    ] }));
    expect(b.players[0].data.profile.age).toBe('adult');
    expect(b.players[1].data.profile.age).toBeUndefined();
  });

  it('names the file with the date', () => {
    expect(backupFileName(new Date(2026, 0, 5))).toBe('taller-de-chispa-2026-01-05.json');
  });
});

describe('backup text code', () => {
  beforeEach(() => device({ p1: clara, p2: tomas }));
  afterEach(() => { delete (globalThis as any).localStorage; });

  it('round trips compressed (when the runtime can) and plain', async () => {
    const b = exportBackup();
    for (const compress of [true, false]) {
      const code = await encodeBackupCode(b, { compress });
      expect(code).toMatch(/^CHISPA1[zj]\.[A-Za-z0-9_-]+$/);
      if (!compress) expect(code.startsWith('CHISPA1j.')).toBe(true);
      // codes survive line breaks and spaces added by chat apps
      const r = await decodeBackupCode(` ${code.slice(0, 20)}\n${code.slice(20)} `);
      expect(r.ok).toBe(true);
      if (r.ok) expect(JSON.parse(r.text)).toEqual(JSON.parse(JSON.stringify(b)));
    }
  });

  it('uses the plain fallback when CompressionStream is missing', async () => {
    const CS = (globalThis as any).CompressionStream;
    (globalThis as any).CompressionStream = undefined;
    try {
      const code = await encodeBackupCode(exportBackup());
      expect(code.startsWith('CHISPA1j.')).toBe(true);
      const r = await decodeBackupCode(code);
      expect(r.ok && ok(r.text).players.map((p) => p.name)).toEqual(['Clara', 'Tomás']);
    } finally { (globalThis as any).CompressionStream = CS; }
  });

  it('keeps non-ASCII names intact', async () => {
    const r = await decodeBackupCode(await encodeBackupCode(exportBackup(), { compress: false }));
    expect(r.ok && ok(r.text).players[1].name).toBe('Tomás');
  });

  it('accepts pasted JSON and rejects garbage codes', async () => {
    expect(await decodeBackupCode('')).toEqual({ ok: false, error: 'empty' });
    expect(await decodeBackupCode('hola')).toEqual({ ok: false, error: 'foreign' });
    expect((await decodeBackupCode('CHISPA1z.AAAA')).ok).toBe(false);
    expect((await decodeBackupCode('CHISPA1j.' + btoa('\xff\xfe'))).ok).toBe(false);
    const r = await decodeBackupCode(JSON.stringify(exportBackup()));
    expect(r.ok).toBe(true);
  });
});
