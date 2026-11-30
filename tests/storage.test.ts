import { afterEach, describe, expect, it } from 'vitest';
import { load } from '../src/storage';

const mem = (init: Record<string, string>) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const saveWith = (extra: object) => mem({ 'chispa.players.v1': JSON.stringify({ current: 'p1', ids: ['p1'] }), 'chispa.save.v1:p1': JSON.stringify({ lang: 'es', ...extra }) });

describe('vibration setting in the save data', () => {
  afterEach(() => { delete (globalThis as any).localStorage; });
  it('is on for saves from before it existed', () => {
    (globalThis as any).localStorage = saveWith({});
    expect(load().vibrate).toBe(true);
  });
  it('keeps a player who turned it off', () => {
    (globalThis as any).localStorage = saveWith({ vibrate: false });
    expect(load().vibrate).toBe(false);
  });
  it('repairs a broken value', () => {
    (globalThis as any).localStorage = saveWith({ vibrate: 'yes' });
    expect(load().vibrate).toBe(true);
  });
});
