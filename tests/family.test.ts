import { afterEach, describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { familyReport, fmtTime, ofConcept, suggestedLevel } from '../src/familyReport';
import { createPlayer, listPlayers, load, readBackup, readPlayer, store } from '../src/storage';
import { dayKey } from '../src/wellbeing';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const device = (players: Record<string, object>) => {
  const init: Record<string, string> = { 'chispa.players.v1': JSON.stringify({ current: Object.keys(players)[0], ids: Object.keys(players) }) };
  for (const [id, s] of Object.entries(players)) init[`chispa.save.v1:${id}`] = JSON.stringify(s);
  (globalThis as any).localStorage = mem(init);
  return load();
};
const NOW = new Date(2026, 10, 30, 18).getTime();

describe('families panel report', () => {
  afterEach(() => { delete (globalThis as any).localStorage; });

  it('collects ideas by world, experiments, medals, stuck levels and time', () => {
    const d = device({ p1: {
      lang: 'es', contentV: 2, profile: { name: 'Clara', onboarded: true },
      stars: { 'w1-1': 3, 'w1-2': 2, 'w2-1': 1, 'w5-1': 3 }, tries: { 'w1-1': 1, 'w1-5': 8, 'w2-2': 12 },
      tried: { 'w1-1': true }, elegant: { 'w1-1': true }, otherWay: { 'w1-2': true }, achievements: { a: 1, b: 2 },
      play: { [dayKey(NOW)]: 900, [dayKey(NOW - 86_400_000)]: 600, [dayKey(NOW - 20 * 86_400_000)]: 3000 }, playAll: 9000,
    } });
    const r = familyReport(d, LEVELS, NOW);
    expect(r.ideas.map((x) => x.world.n)).toEqual([1, 2, 5]);
    expect(r.ideas[0].titles).toContain('La gravedad');
    expect(r.stars).toBe(9);
    expect(r.solved).toBe(4);
    expect(r.elegant).toBe(1);
    expect(r.otherWay).toBe(1);
    expect(r.badges).toBe(2);
    expect(r.tried).toEqual(['La gravedad']);
    expect(r.homeAvailable).toBe(4);
    expect(r.weekSec).toBe(1500);
    expect(r.totalSec).toBe(9000);
    // unsolved first, then the toughest
    expect(r.stuck.map((s) => [s.id, s.solved, s.ghost])).toEqual([['w2-2', false, true], ['w1-5', false, false]]);
    expect(r.stuck[1].label).toMatch(/^1-\d$/);
    // the latest level won whose experiment wasn't tried
    expect(r.suggestion?.id).toBe('w5-1');
  });

  it('works for a brand new player', () => {
    const d = device({ p1: { lang: 'es' } });
    const r = familyReport(d, LEVELS, NOW);
    expect(r.ideas).toEqual([]);
    expect(r.stuck).toEqual([]);
    expect(r.suggestion).toBeNull();
    expect(r.weekSec).toBe(0);
  });

  it('reads any player on this device', () => {
    device({ p1: { profile: { name: 'Clara', onboarded: true }, stars: { 'w1-1': 3 } }, p2: { profile: { name: 'Tomás', onboarded: true }, stars: { 'w1-1': 1, 'w1-2': 1 } } });
    expect(listPlayers().map((p) => p.name)).toEqual(['Clara', 'Tomás']);
    expect(familyReport(readPlayer('p2'), LEVELS, NOW).solved).toBe(2);
    expect(readPlayer('p1')).toBe(store());
  });

  it('suggests a tried experiment again when all were tried', () => {
    expect(suggestedLevel(LEVELS, { 'w1-1': 2 }, { 'w1-1': true })?.id).toBe('w1-1');
    expect(suggestedLevel(LEVELS, {}, {})).toBeNull();
  });

  it('names experiments naturally', () => {
    expect(ofConcept('El péndulo', 'es')).toBe('del péndulo');
    expect(ofConcept('La gravedad', 'es')).toBe('de la gravedad');
    expect(ofConcept('¡Sos un inventor!', 'es')).toBe('de “¡Sos un inventor!”');
    expect(ofConcept('Pendulums', 'en')).toBe('the “Pendulums” experiment');
  });

  it('formats times', () => {
    expect(fmtTime(0, 'es')).toBe('0 min');
    expect(fmtTime(30, 'es')).toBe('menos de 1 min');
    expect(fmtTime(45 * 60, 'es')).toBe('45 min');
    expect(fmtTime(80 * 60, 'en')).toBe('1 h 20 min');
    expect(fmtTime(120 * 60, 'en')).toBe('2 h');
  });
});

describe('save: play time and breaks', () => {
  afterEach(() => { delete (globalThis as any).localStorage; });

  it('old saves get the defaults: breaks every 30 min, no daily limit, no play time', () => {
    const d = device({ p1: { lang: 'es', stars: { 'w1-1': 1 } } });
    expect(d.wellbeing).toEqual({ breakMin: 30, dailyMin: 0, unlockedDay: '' });
    expect(d.play).toEqual({});
    expect(d.playAll).toBe(0);
  });

  it('keeps valid settings and drops junk', () => {
    const d = device({ p1: { wellbeing: { breakMin: 45, dailyMin: 60, unlockedDay: '2026-11-30' }, play: { '2026-11-29': 100, bad: 3, '2026-11-28': 'x' }, playAll: 500 } });
    expect(d.wellbeing).toEqual({ breakMin: 45, dailyMin: 60, unlockedDay: '2026-11-30' });
    expect(d.play).toEqual({ '2026-11-29': 100 });
    const e = device({ p1: { wellbeing: { breakMin: 7, dailyMin: -1 }, playAll: -4 } });
    expect(e.wellbeing).toEqual({ breakMin: 30, dailyMin: 0, unlockedDay: '' });
    expect(e.playAll).toBe(0);
  });

  it('a new player inherits the grown-up settings but not the unlocked day', () => {
    device({ p1: { wellbeing: { breakMin: 20, dailyMin: 45, unlockedDay: '2026-11-30' }, play: { '2026-11-30': 99 } } });
    createPlayer();
    expect(store().wellbeing).toEqual({ breakMin: 20, dailyMin: 45, unlockedDay: '' });
    expect(store().play).toEqual({});
  });

  it('backups carry play time and settings', () => {
    const r = readBackup(JSON.stringify({ app: 'el-taller-de-chispa', format: 1, players: [{ id: 'p1', save: { wellbeing: { breakMin: 60, dailyMin: 90 }, play: { '2026-11-30': 40 } } }, { id: 'p2', save: { wellbeing: 'x', play: [1] } }] }));
    if (!r.ok) throw new Error(r.error);
    expect(r.backup.players[0].data.wellbeing.breakMin).toBe(60);
    expect(r.backup.players[0].data.play).toEqual({ '2026-11-30': 40 });
    expect(r.backup.players[1].data.wellbeing.breakMin).toBe(30);
    expect(r.backup.players[1].data.play).toEqual({});
  });
});
