import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, checkAchievements, rank, track, unseenCount, xp } from '../src/achievements';
import { SHOP, SKIN_PARTS, TIER_REWARD, buy, earned, equip, isEquipped, isOwned, wallet } from '../src/shop';
import { LEVELS } from '../src/levels';
import { resetProgress, store } from '../src/storage';

describe('gamification', () => {
  beforeEach(() => resetProgress());

  it('has unique achievement ids, fully translated', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) for (const s of [a.name, a.desc]) { expect(s.es.length).toBeGreaterThan(0); expect(s.en.length).toBeGreaterThan(0); }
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
    const w1 = LEVELS.filter((l) => l.world === 1).length;
    expect(unseenCount()).toBe(w1 + fresh.length); // one new experiment per won level + new badges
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

describe('star shop', () => {
  beforeEach(() => resetProgress());

  it('has unique, translated items whose badges exist', () => {
    expect(new Set(SHOP.map((i) => i.key)).size).toBe(SHOP.length);
    for (const i of SHOP) {
      expect(i.label.es && i.label.en, i.key).toBeTruthy();
      // 'season': only in the shop during the holiday season (src/season.ts)
      if (i.needs && i.needs !== 'season') expect(ACHIEVEMENTS.some((a) => a.id === i.needs), i.key).toBe(true);
    }
    expect(SKIN_PARTS.length).toBeGreaterThanOrEqual(5);
  });

  it('a fresh player starts with only the free looks and no stars', () => {
    expect(wallet()).toBe(0);
    expect(SHOP.filter((i) => i.needs !== 'season').filter(isOwned).map((i) => i.key).sort()).toEqual(['color:orange', 'hat:none']);
  });

  it('level stars and badges fill the wallet; buying spends and equips', () => {
    LEVELS.filter((l) => l.world === 1).forEach((l) => { store().stars[l.id] = 3; store().tries[l.id] = 1; });
    const badges = checkAchievements(true);
    const expected = LEVELS.filter((l) => l.world === 1).length * 3 + badges.reduce((a, b) => a + TIER_REWARD[b.tier], 0);
    expect(earned()).toBe(expected);
    expect(wallet()).toBe(expected);
    const soccer = SHOP.find((i) => i.key === 'skin:ball:soccer')!;
    expect(buy(soccer)).toBe('ok');
    expect(wallet()).toBe(expected - soccer.price);
    expect(isEquipped(soccer)).toBe(true);
    expect(store().skins.ball).toBe('soccer');
    expect(buy(soccer)).toBe('owned');
    equip(soccer); // tapping again goes back to the original look
    expect(store().skins.ball).toBeUndefined();
  });

  it('cannot overspend or buy badge-locked items', () => {
    const gold = SHOP.find((i) => i.key === 'color:gold')!;
    expect(buy(gold)).toBe('poor');
    store().stars['w1-1'] = 3;
    const helmet = SHOP.find((i) => i.key === 'hat:helmet')!;
    expect(buy(helmet)).toBe('locked');
    expect(wallet()).toBe(3);
  });

  it('a player who completes everything can afford the whole shop', () => {
    LEVELS.forEach((l) => { store().stars[l.id] = 3; });
    const total = LEVELS.length * 3 + ACHIEVEMENTS.reduce((a, b) => a + TIER_REWARD[b.tier], 0);
    const cost = SHOP.reduce((a, i) => a + i.price, 0);
    expect(cost).toBeLessThanOrEqual(total);
    // but it takes a real chunk of the game: levels alone don't buy everything
    expect(cost).toBeGreaterThan(LEVELS.length * 3);
  });
});
