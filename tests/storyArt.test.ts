import { describe, expect, it } from 'vitest';
import { STORY_ORDER } from '../src/storyMeta';
import { ART_KEYS, sceneArt } from '../src/storyArt';

describe('story illustrations', () => {
  it('every scene of the story has a picture', () => {
    for (const id of STORY_ORDER) expect(sceneArt(id), id).toBeTruthy();
  });
  it('the two big finales have their own picture', () => {
    expect(sceneArt('w6-out')).not.toBe(sceneArt('w6-in'));
    expect(sceneArt('w10-out')).not.toBe(sceneArt('w10-in'));
    expect(sceneArt('w3-out')).toBe(sceneArt('w3-in'));
  });
  it('no picture is left unused', () => {
    const used = new Set(STORY_ORDER.map(sceneArt));
    expect(ART_KEYS.length).toBe(used.size);
  });
  it('unknown scenes have none', () => expect(sceneArt('nope')).toBeUndefined());
});
