// Optional Play Games cloud save (src/cloud.ts): off by default, uploads exactly the in-game backup
// and does not keep re-saving by itself.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const calls: { save: { name: string; data: string }[] } = { save: [] };
vi.mock('@capacitor/core', () => ({
  registerPlugin: () => ({
    available: async () => ({ available: true }),
    signIn: async () => ({ signedIn: true }),
    save: async (o: { name: string; data: string }) => { calls.save.push(o); },
    load: async () => ({ data: calls.save.at(-1)?.data ?? '' }),
  }),
}));
vi.mock('../src/native', () => ({ isNative: () => true }));
vi.mock('@capacitor/app', () => ({ App: { addListener: async () => ({ remove: () => {} }) } }));

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

describe('Play Games cloud save', () => {
  beforeEach(() => {
    calls.save = [];
    (globalThis as any).localStorage = mem();
    (globalThis as any).window = globalThis;
    vi.useFakeTimers();
  });
  afterEach(() => { vi.useRealTimers(); delete (globalThis as any).localStorage; vi.resetModules(); });

  it('is off until a grown-up turns it on', async () => {
    const storage = await import('../src/storage');
    const cloud = await import('../src/cloud');
    storage.load();
    storage.saveHooks.after = cloud.cloudAfterSave;
    storage.save();
    await vi.advanceTimersByTimeAsync(60000);
    expect(cloud.cloudOn()).toBe(false);
    expect(calls.save).toHaveLength(0);
  });

  it('uploads the backup, saves again once after a change, and never loops', async () => {
    const storage = await import('../src/storage');
    const cloud = await import('../src/cloud');
    storage.load();
    storage.store().stars['w1-1'] = 3;
    storage.saveHooks.after = cloud.cloudAfterSave;
    expect(await cloud.enableCloud()).toBe(true);
    expect(calls.save).toHaveLength(1);
    const up = JSON.parse(calls.save[0].data);
    expect(up.app).toBe(storage.BACKUP_APP);
    expect(up.players[0].save.stars['w1-1']).toBe(3);
    // a change: one more upload a little later, and then nothing more
    storage.store().stars['w1-4'] = 2;
    storage.save();
    await vi.advanceTimersByTimeAsync(25000);
    expect(calls.save).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(120000);
    expect(calls.save).toHaveLength(2);
    // and it can be read back as a normal backup
    const b = await cloud.cloudLoad();
    expect(b?.players[0].data.stars['w1-4']).toBe(2);
  });
});
