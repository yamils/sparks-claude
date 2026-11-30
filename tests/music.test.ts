import { describe, expect, it } from 'vitest';
import { MUSIC, THEME_IDS, WESTMINSTER, barSec, composeBar, degMidi, IONIAN, midiHz, themeDef, type Voice } from '../src/music';

const NOISE: Voice[] = ['tick', 'wave'];
const BARS = 64;

describe('music', () => {
  it('defines a piece for the title and each of the 10 world themes', () => {
    expect(THEME_IDS).toEqual([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const id of THEME_IDS) {
      const th = MUSIC[id];
      expect(th, `theme ${id}`).toBeDefined();
      expect(th.id).toBe(id);
      expect(th.prog.length).toBeGreaterThan(0);
      expect(th.loop % th.prog.length).toBe(0);
      expect(th.level).toBeGreaterThan(0.3);
      expect(th.level).toBeLessThan(2);
      expect(th.bpm).toBeGreaterThanOrEqual(50);
      expect(th.bpm).toBeLessThanOrEqual(160);
      // a short loop, but not a tiny one
      expect(th.loop * barSec(th)).toBeGreaterThan(20);
      expect(th.loop * barSec(th)).toBeLessThan(90);
      if (th.delay) expect(th.delay.feedback).toBeLessThan(0.6);
    }
  });

  it('falls back to the title piece for unknown themes', () => {
    expect(themeDef(42).id).toBe(-1);
    expect(themeDef(-1).id).toBe(-1);
    expect(themeDef(NaN).id).toBe(-1);
    expect(themeDef(4).name).toBe('blueprint');
  });

  it('scale helpers', () => {
    expect(degMidi(60, IONIAN, 0)).toBe(60);
    expect(degMidi(60, IONIAN, 7)).toBe(72);
    expect(degMidi(60, IONIAN, -1)).toBe(59);
    expect(degMidi(60, IONIAN, 9)).toBe(76);
    expect(midiHz(69)).toBeCloseTo(440);
    expect(midiHz(81)).toBeCloseTo(880);
  });

  it('is deterministic per bar and loops exactly', () => {
    for (const id of THEME_IDS) {
      const th = MUSIC[id];
      for (const bar of [0, 3, 7, th.loop - 1]) {
        expect(composeBar(th, bar)).toEqual(composeBar(th, bar));
        expect(composeBar(th, bar + th.loop)).toEqual(composeBar(th, bar));
        expect(composeBar(th, bar + 5 * th.loop)).toEqual(composeBar(th, bar));
      }
    }
  });

  it('varies from bar to bar within the loop', () => {
    for (const id of THEME_IDS) {
      const th = MUSIC[id];
      const seen = new Set<string>();
      for (let b = 0; b < th.loop; b++) seen.add(JSON.stringify(composeBar(th, b)));
      expect(seen.size, th.name).toBeGreaterThan(th.loop / 2);
    }
  });

  it('every note is in the bar, in range and in the scale of its piece', () => {
    for (const id of THEME_IDS) {
      const th = MUSIC[id];
      const pcs = new Set(th.mode.map((s) => (th.root + s) % 12));
      for (let b = 0; b < BARS; b++) {
        const evs = composeBar(th, b);
        expect(evs.length, `${th.name} bar ${b}`).toBeGreaterThan(0);
        for (const e of evs) {
          expect(e.beat).toBeGreaterThanOrEqual(0);
          expect(e.beat).toBeLessThan(th.beats);
          expect(e.dur).toBeGreaterThan(0);
          expect(e.vol).toBeGreaterThan(0);
          expect(e.vol).toBeLessThanOrEqual(1);
          expect(Number.isFinite(e.midi)).toBe(true);
          if (NOISE.includes(e.voice)) continue;
          expect(e.midi).toBeGreaterThanOrEqual(26);
          expect(e.midi).toBeLessThanOrEqual(100);
          expect(pcs.has(e.midi % 12), `${th.name}: midi ${e.midi}`).toBe(true);
        }
      }
    }
  });

  it('keeps the texture light (few notes per second)', () => {
    for (const id of THEME_IDS) {
      const th = MUSIC[id];
      let n = 0;
      for (let b = 0; b < th.loop; b++) n += composeBar(th, b).length;
      expect(n / (th.loop * barSec(th)), th.name).toBeLessThan(12);
    }
  });

  it('gives each world its own character', () => {
    const sig = (id: number) => {
      const th = MUSIC[id];
      const voices = new Set<string>();
      for (let b = 0; b < th.loop; b++) composeBar(th, b).forEach((e) => voices.add(e.voice));
      return `${th.bpm}/${th.beats}/${th.mode.join()}/${[...voices].sort().join()}`;
    };
    const all = THEME_IDS.map(sig);
    expect(new Set(all).size).toBe(all.length);
    // a few signature traits
    const voicesOf = (id: number) => new Set(Array.from({ length: MUSIC[id].loop }, (_, b) => composeBar(MUSIC[id], b)).flat().map((e) => e.voice));
    expect(MUSIC[5].beats).toBe(3); // the fair waltzes
    expect(voicesOf(1)).toEqual(new Set(['celesta'])); // a music box
    expect(voicesOf(9).has('chime') && voicesOf(9).has('tick')).toBe(true);
    expect(voicesOf(3).has('mallet') && voicesOf(3).has('tick')).toBe(true);
    expect(voicesOf(2).has('flute')).toBe(true);
    expect(MUSIC[7].delay).toBeDefined();
  });

  it('rings the Westminster quarters in the clock tower', () => {
    const th = MUSIC[9];
    const chimes = (b: number) => composeBar(th, b).filter((e) => e.voice === 'chime').map((e) => e.midi);
    expect(chimes(0)).toEqual(WESTMINSTER[0].map((d) => degMidi(th.root, th.mode, d)));
    expect(chimes(0)).toEqual([68, 66, 64, 59]); // G#4 F#4 E4 B3
    expect(chimes(1)).toEqual([]);
  });
});
