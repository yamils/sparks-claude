import { afterEach, describe, expect, it } from 'vitest';
import { load, store } from '../src/storage';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const withSave = (raw: string) => {
  const ls = mem({ 'chispa.players.v1': JSON.stringify({ current: 'p1', ids: ['p1'] }), 'chispa.save.v1:p1': raw });
  (globalThis as any).localStorage = ls;
  load();
  return ls;
};

describe('a half-broken save never breaks the game', () => {
  afterEach(() => { delete (globalThis as any).localStorage; });
  it('repairs fields of the wrong type', () => {
    withSave(JSON.stringify({ stars: null, profile: { name: 123, onboarded: true }, a11y: null, achievements: null, seen: null, stats: null, scenes: null, drafts: null, custom: [{}, null, { id: 'c1', parts: [], goals: [] }] }));
    const s = store();
    expect(s.stars).toEqual({});
    expect(s.profile.name).toBe('');
    expect(s.profile.onboarded).toBe(true);
    expect(s.a11y.big).toBe(false);
    expect(s.scenes).toEqual({});
    expect(s.custom.map((c) => c.id)).toEqual(['c1']);
  });
  it('keeps a copy of an unreadable save before starting over', () => {
    const ls = withSave('{"stars":{"w1-1":3},"profile":{"na');
    expect(store().stars).toEqual({});
    expect(ls.m.get('chispa.save.v1:p1.corrupt')).toContain('"w1-1":3');
  });
});
