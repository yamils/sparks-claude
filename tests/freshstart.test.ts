import { beforeEach, describe, expect, it } from 'vitest';
import { CONTENT_VERSION, freshStart, keepProgress, needsFreshStartOffer, resetProgress, store } from '../src/storage';
import { wallet } from '../src/shop';

describe('fresh start after big updates', () => {
  beforeEach(() => { resetProgress(); store().contentV = CONTENT_VERSION; });

  it('is not offered to players without progress or already up to date', () => {
    expect(needsFreshStartOffer()).toBe(false);
    store().stars['w1-1'] = 3;
    expect(needsFreshStartOffer()).toBe(false);
    store().contentV = 1; store().stars = {};
    expect(needsFreshStartOffer()).toBe(false);
  });

  it('is offered after a big update; keeping progress stops asking', () => {
    store().contentV = CONTENT_VERSION - 1; store().stars['w1-1'] = 3;
    expect(needsFreshStartOffer()).toBe(true);
    keepProgress();
    expect(needsFreshStartOffer()).toBe(false);
    expect(store().stars['w1-1']).toBe(3);
  });

  it('restarts the adventure but keeps name, settings and shop items', () => {
    const s = store();
    s.contentV = CONTENT_VERSION - 1;
    s.profile.name = 'Clara'; s.sound = false;
    s.stars = { 'w1-1': 3, 'w1-2': 2 }; s.achievements = { stars10: 1 }; s.scenes = { prologue: true }; s.tutorialDone = true;
    s.owned = { 'hat:cap': true }; s.look = { color: 'teal', hat: 'cap' }; s.skins = { ball: 'soccer' }; s.spent = 6;
    freshStart();
    expect(s.stars).toEqual({});
    expect(s.achievements).toEqual({});
    expect(s.scenes).toEqual({});
    expect(s.tutorialDone).toBe(false);
    expect(store().profile.name).toBe('Clara');
    expect(store().sound).toBe(false);
    expect(store().owned['hat:cap']).toBe(true);
    expect(store().look.hat).toBe('cap');
    expect(store().skins.ball).toBe('soccer');
    expect(wallet()).toBe(0);
    expect(store().spent).toBe(0);
    expect(needsFreshStartOffer()).toBe(false);
  });
});
