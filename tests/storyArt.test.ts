import { describe, expect, it } from 'vitest';
import { SCENES, STORY_ORDER } from '../src/story';
import { ART_KEYS, LINE_ART, lineArt, lineArtKey, sceneArt } from '../src/storyArt';

describe('story illustrations', () => {
  it('every line of every scene has a picture', () => {
    for (const id of STORY_ORDER) SCENES[id].lines.forEach((_, i) => expect(lineArt(id, i), `${id} line ${i + 1}`).toBeTruthy());
  });
  it('the picture changes along the story: a scene\'s changes point to real pictures and real lines', () => {
    for (const [id, changes] of Object.entries(LINE_ART)) {
      expect(SCENES[id], id).toBeDefined();
      for (const [i, key] of Object.entries(changes)) {
        expect(Number(i), `${id}: line ${i}`).toBeLessThan(SCENES[id].lines.length);
        expect(ART_KEYS, `${id}: ${key}`).toContain(key);
      }
    }
  });
  it('every world\'s closing scene shows the piece being found, then where we go next', () => {
    for (let w = 1; w <= 9; w++) {
      const id = `w${w}-out`, n = SCENES[id].lines.length;
      expect(lineArtKey(id, 0), id).not.toBe(`w${w}`); // not the arrival picture again
      if (w !== 6 && w !== 7) expect(lineArtKey(id, n - 1), id).toBe(`w${w + 1}`); // the clue: the next world
    }
  });
  it('long scenes change picture at least once', () => {
    for (const id of STORY_ORDER) {
      if (SCENES[id].lines.length < 3) continue;
      expect(new Set(SCENES[id].lines.map((_, i) => lineArtKey(id, i))).size, id).toBeGreaterThan(1);
    }
  });
  it('no picture is left unused', () => {
    const used = new Set(STORY_ORDER.flatMap((id) => SCENES[id].lines.map((_, i) => lineArtKey(id, i))));
    for (const k of ART_KEYS) expect(used.has(k), k).toBe(true);
  });
  it('a scene\'s cover is its first picture; unknown scenes have none', () => {
    expect(sceneArt('w1-out')).toBe(lineArt('w1-out', 0));
    expect(sceneArt('w1-in')).toBe(lineArt('w1-in', 1));
    expect(sceneArt('nope')).toBeUndefined();
  });
});
