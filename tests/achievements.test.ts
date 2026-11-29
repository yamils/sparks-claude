import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, COSMETICS, RANKS, checkAchievements, cosmeticUnlocked, rank, track, unseenCount, xp } from '../src/achievements';
import { LEVELS } from '../src/levels';
import { resetProgress, store } from '../src/storage';

describe('gamification', () => {
  beforeEach(() => resetProgress());

  it('has unique achievement ids, fully translated', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) for (const s of [a.name, a.desc]) { expect(s.es.length).toBeGreaterThan(0); expect(s.en.length).toBeGreaterThan(0); }
  });

  it('every cosmetic is unlocked by an existing achievement or rank', () => {
    for (const c of COSMETICS) {
      if (c.need.ach) expect(ACHIEVEMENTS.some((a) => a.id === c.need.ach), c.id).toBe(true);
      if (c.need.rank !== undefined) expect(c.need.rank).toBeLessThan(RANKS.length);
    }
    expect(COSMETICS.filter((c) => cosmeticUnlocked(c)).map((c) => c.id).sort()).toEqual(['none', 'orange']);
  });

  it('a fresh player has nothing unlocked and rank 0', () => {
    expect(checkAchievements(true)).toEqual([]);
    expect(rank().i).toBe(0);
    expect(unseenCount()).toBe(0);
  });

  it('winning levels unlocks experiments, badges, XP and ranks', () => {
    LEVELS.filter((l) => l.world === 1).forEach((l) => { store().stars[l.id] = 3; store().tries[l.id] = 1; });
    const fresh = checkAchievements(true).map((a) => a.id);
    expect(fresh).toEqual(expect.arrayContaining(['stars10', 'world1', 'perfect5', 'firsttry3']));
    expect(xp()).toBeGreaterThan(150);
    expect(rank().i).toBeGreaterThanOrEqual(1);
    expect(unseenCount()).toBe(5 + fresh.length); // 5 new experiments + new badges
  });

  it('secret badges come from experimenting, and run records keep the best', () => {
    expect(track('popsRun', 2, 'max').map((a) => a.id)).not.toContain('party');
    expect(track('popsRun', 3, 'max').map((a) => a.id)).toContain('party');
    track('popsRun', 1, 'max');
    expect(store().stats.popsRun).toBe(3);
  });

  it('trying experiments at home is rewarded', () => {
    store().tried['w1-1'] = true;
    expect(checkAchievements(true).map((a) => a.id)).toContain('home1');
  });
});
