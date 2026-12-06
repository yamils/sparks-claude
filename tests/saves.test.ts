import { afterEach, describe, expect, it } from 'vitest';
import { load, save, store } from '../src/storage';

// What happens when the browser's storage gets damaged (the save-systems checklist): a damaged
// save comes back from the last good copy; a damaged player list is rebuilt, never taken as player 1's.
const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return {
    m,
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};
const clara = { lang: 'es', contentV: 2, prefsV: 3, tutorialDone: true, profile: { name: 'Clara', onboarded: true }, stars: { 'w1-1': 3, 'w1-4': 2 } };
const tomas = { lang: 'es', contentV: 2, prefsV: 3, tutorialDone: true, profile: { name: 'Tomás', onboarded: true }, stars: { 'w1-1': 1 } };

afterEach(() => { delete (globalThis as any).localStorage; });

describe('damaged saves', () => {
  it('a damaged save comes back from the copy of the previous launch', () => {
    const ls = mem({ 'chispa.players.v1': JSON.stringify({ current: 'p1', ids: ['p1'] }), 'chispa.save.v1:p1': JSON.stringify(clara) });
    (globalThis as any).localStorage = ls;
    load();
    expect(ls.m.has('chispa.save.v1:p1.bak')).toBe(true);
    // the save gets cut in half
    ls.m.set('chispa.save.v1:p1', JSON.stringify(clara).slice(0, 40));
    load();
    expect(store().profile.name).toBe('Clara');
    expect(store().stars['w1-4']).toBe(2);
    expect(ls.m.has('chispa.save.v1:p1.corrupt')).toBe(true);
    save();
    expect(JSON.parse(ls.m.get('chispa.save.v1:p1')!).profile.name).toBe('Clara');
  });

  it('a damaged player list is rebuilt from the saves, and nobody is overwritten', () => {
    const ls = mem({ 'chispa.players.v1': '{"current": "p2", "ids": [', 'chispa.save.v1:p1': JSON.stringify(clara), 'chispa.save.v1:p2': JSON.stringify(tomas), 'chispa.save.v1:p1.bak': '{}' });
    (globalThis as any).localStorage = ls;
    load();
    expect(JSON.parse(ls.m.get('chispa.players.v1')!)).toEqual({ current: 'p1', ids: ['p1', 'p2'] });
    expect(store().profile.name).toBe('Clara');
    save();
    expect(JSON.parse(ls.m.get('chispa.save.v1:p2')!).profile.name).toBe('Tomás');
  });
});
