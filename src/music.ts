/**
 * Generative background music: pure composition data (no WebAudio here, so it
 * can be unit-tested). Every world has its own short, loopable piece; audio.ts
 * turns the note events into sound.
 *
 * A piece is a chord progression plus a `compose(bar)` function that returns
 * the notes of one bar. The randomness is seeded by (theme, bar % loop), so a
 * piece is deterministic and loops exactly every `loop` bars.
 */

export type Voice =
  | 'pluck' // warm triangle pluck
  | 'celesta' // music box / celesta
  | 'bell' // soft round bell
  | 'glass' // glassy inharmonic bell
  | 'chime' // tower bell
  | 'pad' // slow detuned pad
  | 'swell' // pad that swells in and out
  | 'flute' // sine with delayed vibrato
  | 'mallet' // marimba-like
  | 'bass' // round sine bass
  | 'organ' // calliope / fair organ
  | 'blip' // short curious arpeggio note
  | 'tick' // clock / machine tick (filtered noise; midi = colour)
  | 'wave'; // sea / wind swell (filtered noise; midi = colour)

/** One note. Times are in beats from the start of the bar. */
export interface NoteEv { beat: number; dur: number; midi: number; voice: Voice; vol: number }

export interface Delay { beats: number; feedback: number; mix: number }

export interface ThemeDef {
  id: number;
  name: string;
  bpm: number;
  /** beats per bar */
  beats: number;
  /** midi note of the tonic (scale degree 0) */
  root: number;
  /** semitones of the mode */
  mode: number[];
  /** chord root (scale degree) of each bar */
  prog: number[];
  /** bars until the piece repeats exactly */
  loop: number;
  /** scale degrees (mod 7) the melody avoids, e.g. [3, 6] for a major pentatonic */
  skip: number[];
  /** loudness trim, measured so every piece sits at about the same level */
  level: number;
  delay?: Delay;
  compose(h: Helper, th: ThemeDef): NoteEv[];
}

export const IONIAN = [0, 2, 4, 5, 7, 9, 11];
export const DORIAN = [0, 2, 3, 5, 7, 9, 10];
export const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
export const MIXOLYDIAN = [0, 2, 4, 5, 7, 9, 10];
export const AEOLIAN = [0, 2, 3, 5, 7, 8, 10];

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Midi note of scale degree `d` (any integer; 7 = one octave up in a 7-note mode). */
export function degMidi(root: number, mode: number[], d: number) {
  const n = mode.length;
  const o = Math.floor(d / n);
  return root + o * 12 + mode[d - o * n];
}

export const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

export interface Helper {
  r: () => number;
  /** chord root degree of this bar */
  c: number;
  /** bar index within the loop */
  b: number;
  deg: (d: number) => number;
  pick: <T>(a: readonly T[]) => T;
  /** true if degree d is a tone of this bar's triad */
  inChord: (d: number) => boolean;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** A random-walk melody over the given beat slots, snapping strong beats to chord tones. */
function walk(h: Helper, th: ThemeDef, slots: number[], o: { lo: number; hi: number; prob: number; dur: number | ((i: number, t: number) => number); voice: Voice; vol: number; strong?: number }): NoteEv[] {
  const out: NoteEv[] = [];
  let d = Math.max(o.lo, Math.min(o.hi, h.c + 7 + h.pick([0, 2, 4])));
  slots.forEach((t, i) => {
    if (h.r() >= o.prob) return;
    const step = h.pick([-2, -1, -1, 1, 1, 2]);
    d += step;
    if (d > o.hi) d = o.hi - (d - o.hi);
    if (d < o.lo) d = o.lo + (o.lo - d);
    if (th.skip.includes(mod(d, 7))) d += step > 0 ? 1 : -1;
    if (o.strong !== undefined && t % o.strong === 0 && !h.inChord(d)) {
      // the nearest chord tone, preferring the direction we were heading
      for (const k of [step > 0 ? 1 : -1, step > 0 ? -1 : 1]) if (h.inChord(d + k)) { d += k; break; }
    }
    d = Math.max(o.lo - 1, Math.min(o.hi + 1, d));
    const dur = typeof o.dur === 'function' ? o.dur(i, t) : o.dur;
    out.push({ beat: t, dur, midi: h.deg(d), voice: o.voice, vol: o.vol * (0.8 + h.r() * 0.2) });
  });
  return out;
}

const range = (from: number, to: number, step: number) => { const a: number[] = []; for (let t = from; t < to - 1e-9; t += step) a.push(Math.round(t * 1000) / 1000); return a; };
const triad = (h: Helper, c: number, voice: Voice, vol: number, dur: number, beat = 0, extra: number[] = []): NoteEv[] =>
  [0, 2, 4, ...extra].map((x) => ({ beat, dur, midi: h.deg(c + x), voice, vol }));

// ------------------------------------------------------------ the pieces

/** Title: a warm signature melody (fixed), first on a pluck, then on a flute. */
const SIGNATURE: [number, number, number][][] = [
  [[0, 7, 1.5], [1.5, 6, 0.5], [2, 4, 1], [3, 2, 1]],
  [[0, 4, 1.5], [1.5, 3, 0.5], [2, 1, 2]],
  [[0, 5, 1], [1, 4, 1], [2, 5, 1], [3, 7, 1]],
  [[0, 7, 2], [2, 5, 1], [3, 3, 1]],
  [[0, 7, 1.5], [1.5, 6, 0.5], [2, 4, 1], [3, 7, 1]],
  [[0, 8, 1.5], [1.5, 7, 0.5], [2, 6, 1], [3, 4, 1]],
  [[0, 5, 1], [1, 7, 1], [2, 9, 1], [3, 8, 1]],
  [[0, 8, 2], [2, 6, 1], [3, 4, 1]],
];

/** Westminster quarters, as scale degrees of E major an octave up (G# F# E B). */
export const WESTMINSTER = [[9, 8, 7, 4], [7, 9, 8, 4], [7, 8, 9, 7], [9, 7, 8, 4], [4, 8, 9, 7]];

const T = (t: Omit<ThemeDef, 'loop' | 'level'> & { loop?: number; level?: number }): ThemeDef => ({ loop: t.prog.length * 2, level: 1, ...t });

export const MUSIC: Record<number, ThemeDef> = {
  [-1]: T({
    id: -1, name: 'title', bpm: 88, beats: 4, root: 53, mode: IONIAN, prog: [0, 4, 5, 3, 0, 4, 3, 4], skip: [3, 6], level: 0.68,
    compose(h) {
      const sig = SIGNATURE[h.b % 8];
      const second = h.b >= 8;
      const ev: NoteEv[] = [
        { beat: 0, dur: 1.9, midi: h.deg(h.c - 7), voice: 'bass', vol: 0.55 },
        { beat: 2, dur: 1.9, midi: h.deg(h.c - 3), voice: 'bass', vol: 0.4 },
        ...triad(h, h.c, 'pad', 0.35, 4),
        ...sig.map(([beat, d, dur]) => ({ beat, dur, midi: h.deg(d + 7), voice: (second ? 'flute' : 'pluck') as Voice, vol: second ? 0.6 : 0.7 })),
      ];
      if (h.r() < 0.5) ev.push({ beat: 3.5, dur: 1, midi: h.deg(h.c + 14 + h.pick([0, 2, 4])), voice: 'celesta', vol: 0.25 });
      return ev;
    },
  }),
  // Patio: bright plucks, bouncy bass, off-beat chords, G major pentatonic.
  0: T({
    id: 0, name: 'garden', bpm: 116, beats: 4, root: 55, mode: IONIAN, prog: [0, 3, 4, 0, 5, 3, 1, 4], skip: [3, 6], level: 1.62,
    compose(h, th) {
      const ev: NoteEv[] = [
        { beat: 0, dur: 0.9, midi: h.deg(h.c - 7), voice: 'bass', vol: 0.5 },
        { beat: 2, dur: 0.9, midi: h.deg(h.c - 3), voice: 'bass', vol: 0.4 },
        ...[0.5, 1.5, 2.5, 3.5].map((beat, i) => ({ beat, dur: 0.4, midi: h.deg(h.c + (i % 2 ? 4 : 2)), voice: 'pluck' as Voice, vol: 0.28 })),
        ...walk(h, th, range(0, 4, 0.5), { lo: 7, hi: 16, prob: 0.45, dur: 0.5, voice: 'pluck', vol: 0.6, strong: 1 }),
      ];
      if (h.r() < 0.4) ev.push({ beat: 3.5, dur: 0.4, midi: h.deg(h.c - 6), voice: 'bass', vol: 0.3 });
      return ev;
    },
  }),
  // Juguetería: a music box — celesta arpeggios, a high tune, a soft low comb note.
  1: T({
    id: 1, name: 'toys', bpm: 96, beats: 4, root: 62, mode: IONIAN, prog: [0, 5, 3, 4, 0, 5, 1, 4], skip: [], level: 1.2,
    compose(h, th) {
      const arp = [0, 2, 4, 7, 9, 7, 4, 2];
      const ev: NoteEv[] = [
        { beat: 0, dur: 3, midi: h.deg(h.c - 7), voice: 'celesta', vol: 0.45 },
        ...arp.map((x, i) => ({ beat: i * 0.5, dur: 1, midi: h.deg(h.c + x), voice: 'celesta' as Voice, vol: i % 2 ? 0.22 : 0.3 })).filter(() => h.r() > 0.12),
        ...walk(h, th, [0, 1, 2, 3], { lo: 9, hi: 16, prob: 0.6, dur: 1.5, voice: 'celesta', vol: 0.5, strong: 2 }),
      ];
      return ev;
    },
  }),
  // Taller del Viento: airy pads, a flute with vibrato, a gust of wind every 4 bars. D mixolydian.
  2: T({
    id: 2, name: 'wind', bpm: 66, beats: 4, root: 50, mode: MIXOLYDIAN, prog: [0, 6, 3, 0, 0, 6, 4, 3], skip: [3, 6], level: 0.58,
    compose(h, th) {
      const slots = [0, 1, 1.5, 2, 3].filter(() => h.r() < 0.45);
      if (!slots.length) slots.push(0);
      const ev: NoteEv[] = [
        ...triad(h, h.c, 'pad', 0.45, 4.2),
        { beat: 0, dur: 4.2, midi: h.deg(h.c - 7), voice: 'pad', vol: 0.3 },
        ...walk(h, th, slots, { lo: 7, hi: 14, prob: 1, dur: (i) => (slots[i + 1] ?? 4.4) - slots[i], voice: 'flute', vol: 0.5, strong: 2 }),
      ];
      if (h.b % 4 === 3) ev.push({ beat: 0, dur: 4, midi: 80, voice: 'wave', vol: 0.3 });
      return ev;
    },
  }),
  // Fábrica: a marimba ostinato over a soft machine tick. E dorian.
  3: T({
    id: 3, name: 'factory', bpm: 120, beats: 4, root: 52, mode: DORIAN, prog: [0, 3, 0, 3, 2, 6, 3, 6], skip: [1, 5], level: 1.24,
    compose(h, th) {
      const ost = [0, 4, 2, 4, 7, 4, 2, 4];
      const ev: NoteEv[] = [
        ...range(0, 4, 0.5).map((beat) => ({ beat, dur: 0.1, midi: beat % 1 ? 86 : 93, voice: 'tick' as Voice, vol: beat % 1 ? 0.2 : 0.35 })),
        ...ost.map((x, i) => ({ beat: i * 0.5, dur: 0.5, midi: h.deg(h.c + x), voice: 'mallet' as Voice, vol: i % 2 ? 0.3 : 0.4 })),
        { beat: 0, dur: 1, midi: h.deg(h.c - 7), voice: 'mallet', vol: 0.55 },
        { beat: 1.5, dur: 1, midi: h.deg(h.c - 7), voice: 'mallet', vol: 0.4 },
        ...walk(h, th, [0, 1, 2, 3], { lo: 9, hi: 16, prob: 0.35, dur: 1, voice: 'mallet', vol: 0.45, strong: 2 }),
      ];
      return ev;
    },
  }),
  // Laboratorio: curious sixteenth-note arpeggios in C lydian (I–II), with glassy pings.
  4: T({
    id: 4, name: 'blueprint', bpm: 100, beats: 4, root: 60, mode: LYDIAN, prog: [0, 1, 0, 1, 5, 1, 4, 1], skip: [], level: 1.35,
    compose(h) {
      const pats = [[0, 2, 4, 7], [7, 4, 2, 0], [0, 4, 2, 7], [0, 2, 4, 2], [4, 7, 8, 7]];
      const ev: NoteEv[] = [{ beat: 0, dur: 3.8, midi: h.deg(h.c - 7), voice: 'bass', vol: 0.45 }];
      for (let beat = 0; beat < 4; beat++) {
        if (h.r() < 0.2) continue;
        const p = h.pick(pats);
        p.forEach((x, i) => { if (h.r() > 0.15) ev.push({ beat: beat + i * 0.25, dur: 0.3, midi: h.deg(h.c + x), voice: 'blip', vol: i === 0 ? 0.35 : 0.28 }); });
      }
      if (h.r() < 0.35) ev.push({ beat: h.pick([2.5, 3.5]), dur: 1.5, midi: h.deg(h.c + h.pick([11, 12, 14])), voice: 'glass', vol: 0.3 });
      return ev;
    },
  }),
  // Feria: a light waltz — oom-pah-pah with a fair-organ tune. F major, 3/4.
  5: T({
    id: 5, name: 'fair', bpm: 152, beats: 3, root: 53, mode: IONIAN, prog: [0, 0, 4, 4, 4, 4, 0, 0, 3, 3, 0, 0, 4, 4, 0, 0], skip: [], level: 1.08,
    compose(h, th) {
      const rhythms = [[[0, 2], [2, 1]], [[0, 1], [1, 1], [2, 1]], [[0, 1.5], [1.5, 0.5], [2, 1]], [[0, 3]]];
      const rh = h.b % 4 === 3 ? rhythms[3] : h.pick(rhythms.slice(0, 3));
      const mel = walk(h, th, rh.map((x) => x[0]), { lo: 7, hi: 14, prob: 1, dur: (i) => rh[i][1] * 0.9, voice: 'organ', vol: 0.4, strong: 3 });
      const ev: NoteEv[] = [
        { beat: 0, dur: 0.8, midi: h.deg(h.b % 2 ? h.c - 3 : h.c - 7), voice: 'bass', vol: 0.55 },
        ...triad(h, h.c, 'organ', 0.17, 0.45, 1),
        ...triad(h, h.c, 'organ', 0.15, 0.45, 2),
        ...mel,
      ];
      return ev;
    },
  }),
  // Faro: slow sea waves, a swelling pad, a few soft bells. Eb major.
  6: T({
    id: 6, name: 'sea', bpm: 60, beats: 4, root: 51, mode: IONIAN, prog: [0, 3, 0, 4, 5, 3, 1, 4], skip: [3, 6], level: 0.9,
    compose(h, th) {
      const ev: NoteEv[] = [
        ...triad(h, h.c, 'swell', 0.45, 4.3),
        { beat: 0, dur: 3.5, midi: h.deg(h.c - 7), voice: 'bass', vol: 0.4 },
        ...walk(h, th, [0, 1.5, 2, 3], { lo: 7, hi: 12, prob: 0.4, dur: 2, voice: 'bell', vol: 0.35, strong: 2 }),
      ];
      if (h.b % 2 === 0) ev.push({ beat: 0, dur: 8, midi: 72, voice: 'wave', vol: 0.5 });
      return ev;
    },
  }),
  // Mina de Cristal: echoing glass bells over a low drone. A minor, long delay.
  7: T({
    id: 7, name: 'mine', bpm: 76, beats: 4, root: 57, mode: AEOLIAN, prog: [0, 5, 2, 6, 0, 5, 3, 4], skip: [1, 5], level: 1.48,
    delay: { beats: 0.75, feedback: 0.45, mix: 0.45 },
    compose(h, th) {
      const ev: NoteEv[] = [
        { beat: 0, dur: 4.2, midi: h.deg(h.c - 7), voice: 'pad', vol: 0.3 },
        { beat: 0, dur: 4.2, midi: h.deg(h.c - 3), voice: 'pad', vol: 0.22 },
        ...walk(h, th, range(0, 4, 0.5), { lo: 7, hi: 16, prob: 0.3, dur: 3, voice: 'glass', vol: 0.45, strong: 2 }),
      ];
      if (h.r() < 0.2) ev.push({ beat: h.pick([1.75, 3.25]), dur: 2, midi: h.deg(h.pick([18, 19, 21])), voice: 'glass', vol: 0.2 });
      return ev;
    },
  }),
  // Observatorio: very slow spacey pads (two bars a chord) and twinkling stars. D lydian, long echo.
  8: T({
    id: 8, name: 'space', bpm: 54, beats: 4, root: 50, mode: LYDIAN, prog: [0, 0, 1, 1, 5, 5, 4, 1], skip: [], level: 1.15,
    delay: { beats: 1, feedback: 0.5, mix: 0.5 },
    compose(h) {
      const ev: NoteEv[] = [];
      if (h.b % 2 === 0) {
        ev.push(...triad(h, h.c, 'pad', 0.3, 8.3, 0, [8]));
        ev.push({ beat: 0, dur: 8.3, midi: h.deg(h.c - 7), voice: 'pad', vol: 0.3 });
      }
      const n = 1 + Math.floor(h.r() * 3);
      for (let i = 0; i < n; i++) {
        ev.push({ beat: Math.floor(h.r() * 8) / 2, dur: 1.5, midi: h.deg(h.c + h.pick([14, 16, 18, 21])), voice: 'glass', vol: 0.25 });
      }
      return ev;
    },
  }),
  // Torre del Reloj: tick-tock, Westminster-style chimes every other bar, a little answer between. E major.
  9: T({
    id: 9, name: 'clock', bpm: 84, beats: 4, root: 52, mode: IONIAN, prog: [0, 4, 0, 4, 3, 0, 0, 4, 4, 0], skip: [3, 6], level: 1.15,
    compose(h, th) {
      const ev: NoteEv[] = [
        ...[0, 1, 2, 3].map((beat) => ({ beat, dur: 0.1, midi: beat % 2 ? 79 : 91, voice: 'tick' as Voice, vol: 0.3 })),
        { beat: 0, dur: 3, midi: h.deg(h.c - 7), voice: 'bass', vol: 0.35 },
      ];
      if (h.b % 2 === 0) {
        WESTMINSTER[(h.b / 2) % 5].forEach((d, i) => ev.push({ beat: i, dur: 3, midi: h.deg(d), voice: 'chime', vol: 0.5 }));
        ev.push(...triad(h, h.c, 'pad', 0.2, 4));
      } else {
        ev.push(...triad(h, h.c, 'pad', 0.3, 4));
        ev.push(...walk(h, th, [0.5, 1, 1.5, 2, 2.5, 3], { lo: 7, hi: 14, prob: 0.3, dur: 0.5, voice: 'pluck', vol: 0.35, strong: 1 }));
      }
      return ev;
    },
  }),
};

export const THEME_IDS = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The piece for a renderer theme index (unknown values fall back to the title piece). */
export function themeDef(theme: number): ThemeDef {
  return MUSIC[theme] ?? MUSIC[-1];
}

/** The notes of bar `bar` of a piece: deterministic, and periodic with `loop`. */
export function composeBar(th: ThemeDef, bar: number): NoteEv[] {
  const b = mod(bar, th.loop);
  const c = th.prog[b % th.prog.length];
  const r = mulberry((th.id + 2) * 7919 + b * 104729);
  const h: Helper = {
    r, c, b,
    deg: (d) => degMidi(th.root, th.mode, d),
    pick: (a) => a[Math.floor(r() * a.length)],
    inChord: (d) => [0, 2, 4].includes(mod(d - c, 7)),
  };
  return th.compose(h, th).filter((e) => e.beat >= 0 && e.beat < th.beats && e.dur > 0);
}

/** Seconds per beat and per bar. */
export const beatSec = (th: ThemeDef) => 60 / th.bpm;
export const barSec = (th: ThemeDef) => (60 / th.bpm) * th.beats;
