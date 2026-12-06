import type { FxEvent, Material } from './core/simulation';
import { type NoteEv, type ThemeDef, type Voice, barSec, beatSec, composeBar, midiHz, mulberry, themeDef } from './music';

/**
 * All sound is synthesized with WebAudio: no audio files to license, tiny
 * download, works offline.
 */
/** the music's level (the sounds are louder; it ducks under Chispa's voice) */
const MUSIC_VOL = 0.16;

class Audio {
  ctx?: AudioContext;
  master?: GainNode;
  musicGain?: GainNode;
  soundOn = true;
  musicOn = true;
  private musicTimer = 0;
  private nextBar = 0;
  private bar = 0;

  unlock() {
    if (!this.ready()) return;
    if (this.away) return;
    this.setMusic(this.musicOn);
  }

  /** Makes the audio context (and wakes it) without starting the music: for sounds that play before
   *  the first tap, like the opening animation (the Android app allows that; a browser keeps the
   *  context suspended until the player touches the page). */
  ready() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return undefined;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      // a soft limiter at the end: a long chain reaction (dozens of clacks at once) never distorts
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 12;
      limiter.attack.value = 0.003; limiter.release.value = 0.25;
      this.master.connect(limiter).connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = MUSIC_VOL;
      this.musicGain.connect(this.master);
    }
    if (!this.away && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** Leaving the app (other tab, other window or app, screen off) silences everything. */
  private away = false;
  pause() {
    if (this.away) return;
    this.away = true;
    clearInterval(this.musicTimer);
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }
  resume() {
    if (!this.away) return;
    this.away = false;
    if (!this.ctx) return;
    this.ctx.resume();
    this.setMusic(this.musicOn);
  }

  private tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; slide?: number; delay?: number; dest?: AudioNode } = {}) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + (opts.delay ?? 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = opts.type ?? 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opts.slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.3, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(opts.dest ?? this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol: number, freq = 1200, q = 1) {
    if (!this.ctx || !this.master) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.master);
    src.start();
  }

  ui(kind: 'click' | 'pick' | 'drop' | 'error' | 'whoosh' | 'poof') {
    if (!this.soundOn) return;
    switch (kind) {
      case 'click': this.tone(880, 0.06, { type: 'triangle', vol: 0.15 }); break;
      case 'pick': this.tone(520, 0.08, { type: 'triangle', vol: 0.18, slide: 1.5 }); break;
      case 'drop': this.tone(300, 0.1, { type: 'triangle', vol: 0.2, slide: 0.7 }); this.noise(0.05, 0.15, 800); break;
      case 'error': this.tone(200, 0.15, { type: 'square', vol: 0.08 }); this.tone(160, 0.2, { type: 'square', vol: 0.08, delay: 0.1 }); break;
      case 'whoosh': this.noise(0.35, 0.25, 600, 0.6); break;
      case 'poof': this.noise(0.22, 0.5, 1400, 0.6); this.tone(520, 0.16, { type: 'sine', vol: 0.12, slide: 0.45 }); break;
    }
  }

  /** music under Chispa's voice: down while she talks, back up gently after */
  duck(on: boolean) {
    if (!this.ctx || !this.musicGain) return;
    const g = this.musicGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? MUSIC_VOL * 0.35 : MUSIC_VOL, t + (on ? 0.25 : 0.8));
  }

  hit(material: Material | undefined, power: number) {
    if (!this.soundOn) return;
    // the same thump many times in a row sounds mechanical: each one a touch higher or lower
    const tone = (f: number, d: number, o: Parameters<Audio['tone']>[2] = {}) => this.tone(f * (0.95 + Math.random() * 0.1), d, o);
    const v = Math.min(0.35, 0.04 + power * 0.025);
    switch (material) {
      case 'rubber': tone(260 + power * 12, 0.16, { type: 'sine', vol: v, slide: 1.6 }); break;
      case 'steel': tone(1400, 0.25, { type: 'triangle', vol: v * 0.6 }); tone(2100, 0.18, { vol: v * 0.3 }); this.noise(0.04, v, 3000); break;
      case 'wood': this.noise(0.06, v * 1.6, 700, 2); tone(180, 0.06, { type: 'triangle', vol: v * 0.6 }); break;
      case 'balloon': tone(140, 0.12, { vol: v * 0.8, slide: 1.3 }); break;
      case 'plant': this.noise(0.05, v, 1500, 3); break;
      case 'fur': tone(170, 0.08, { type: 'sine', vol: v * 0.7, slide: 0.7 }); break;
      case 'glass': tone(1900, 0.12, { type: 'sine', vol: v * 0.5 }); tone(2850, 0.08, { type: 'sine', vol: v * 0.25 }); break;
      case 'water': tone(700, 0.06, { type: 'sine', vol: v * 0.4, slide: 1.8 }); break;
      default: this.noise(0.05, v * 1.2, 500, 1.5);
    }
  }

  fx(e: FxEvent) {
    if (!this.soundOn) return;
    switch (e.kind) {
      case 'hit': this.hit(e.material, e.power ?? 3); break;
      case 'boing': this.tone(180, 0.35, { type: 'triangle', vol: 0.3, slide: 3 }); break;
      case 'pop': this.noise(0.18, 0.8, 1800, 0.5); this.tone(90, 0.1, { vol: 0.3 }); break;
      case 'press': this.tone(600, 0.05, { type: 'square', vol: 0.08 }); this.tone(900, 0.08, { type: 'square', vol: 0.08, delay: 0.06 }); break;
      case 'switch': this.tone(110, 0.4, { type: 'sawtooth', vol: 0.05, slide: 2 }); break;
      case 'spark': [1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', vol: 0.15, delay: i * 0.05 })); break;
      case 'snip': this.noise(0.05, 0.5, 4000, 4); this.tone(1800, 0.04, { type: 'square', vol: 0.05 }); break;
      case 'launch': this.noise(1.4, 0.35, 300, 0.4); this.tone(90, 0.8, { type: 'sawtooth', vol: 0.06, slide: 2.5 }); break;
      case 'flame': break;
      case 'splash': this.noise(0.35, 0.4, 900, 0.6); this.tone(220, 0.15, { vol: 0.08, slide: 0.5 }); break;
      case 'win': this.fanfare(); break;
      // each goal met rings one step higher: C, E, G, C...
      case 'goal': { const n = Math.max(0, (e.power ?? 1) - 1); const f0 = [523, 659, 784, 1046, 1318][n % 5]; this.tone(f0, 0.22, { type: 'triangle', vol: 0.2 }); this.tone(f0 * 1.5, 0.3, { type: 'sine', vol: 0.12, delay: 0.07 }); this.tone(f0 * 2, 0.35, { type: 'sine', vol: 0.08, delay: 0.14 }); break; }
      case 'goalAll': this.noise(0.5, 0.25, 2500, 0.4); this.tone(196, 0.5, { type: 'triangle', vol: 0.22, slide: 2 }); break;
      // animal friends: short and cute
      case 'woof': this.tone(420, 0.09, { type: 'square', vol: 0.09, slide: 0.55 }); this.tone(380, 0.11, { type: 'square', vol: 0.09, slide: 0.5, delay: 0.14 }); this.noise(0.06, 0.12, 900, 2); break;
      case 'squeak': this.tone(1700, 0.08, { type: 'sine', vol: 0.12, slide: 1.5 }); this.tone(2100, 0.1, { type: 'sine', vol: 0.1, slide: 1.3, delay: 0.09 }); break;
      case 'chirp': [0, 0.09, 0.18].forEach((d, i) => this.tone(2300 + i * 300, 0.07, { type: 'sine', vol: 0.09, slide: 1.35, delay: d })); break;
      case 'yelp': this.tone(900, 0.12, { type: 'triangle', vol: 0.1, slide: 1.6 }); break;
      case 'spot': this.tone(880, 0.07, { type: 'triangle', vol: 0.1 }); this.tone(1320, 0.1, { type: 'triangle', vol: 0.1, delay: 0.06 }); break;
      case 'heart': case 'sweat': break;
      // party & garden
      case 'ding': {
        // a bell: a few inharmonic partials that ring on (louder for a harder hit)
        const v = Math.min(0.22, 0.08 + (e.power ?? 4) * 0.012);
        [[784, 1, 1.6], [1568, 0.45, 1.1], [2164, 0.3, 0.8], [3920, 0.12, 0.4]].forEach(([f, k, d]) => this.tone(f, d, { type: 'sine', vol: v * k }));
        this.noise(0.03, 0.12, 4000, 2);
        break;
      }
      case 'confetti':
        // a party popper: a puff, then a happy "ta-da"
        this.noise(0.16, 0.6, 2200, 0.7); this.tone(160, 0.12, { type: 'triangle', vol: 0.2, slide: 0.5 });
        [659, 988].forEach((f, i) => this.tone(f, i ? 0.3 : 0.12, { type: 'triangle', vol: 0.14, delay: 0.12 + i * 0.12 }));
        break;
      case 'drip': this.tone(e.power ? 950 : 520, 0.07, { type: 'sine', vol: e.power ? 0.07 : 0.04, slide: 1.7 }); break;
      case 'fill': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, { type: 'sine', vol: 0.13, delay: i * 0.07, slide: 1.02 })); this.noise(0.25, 0.15, 900, 0.8); break;
      case 'bloom': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.1, delay: i * 0.09 })); break;
      case 'sizzle': this.noise(0.12, 0.06, 5200, 1.5); break;
    }
  }

  /** Chispa's little reactions: dizzy (a wobbly slide), snoring (a soft low breath), waking up, trying something on */
  react(kind: 'dizzy' | 'snore' | 'wake' | 'try' | 'oops') {
    if (!this.soundOn) return;
    switch (kind) {
      case 'dizzy': [0, 0.22, 0.44].forEach((d, i) => this.tone(900 - i * 150, 0.24, { type: 'sine', vol: 0.09, slide: 0.55, delay: d })); break;
      case 'snore': this.noise(0.9, 0.05, 350, 0.8); this.tone(110, 0.9, { type: 'sine', vol: 0.05, slide: 1.3 }); break;
      case 'wake': this.tone(300, 0.2, { type: 'triangle', vol: 0.13, slide: 2.6 }); this.tone(1200, 0.12, { type: 'sine', vol: 0.06, delay: 0.16 }); break;
      case 'try': this.noise(0.25, 0.4, 1600, 0.6); [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.1, delay: 0.3 + i * 0.08 })); break;
      case 'oops': this.tone(500, 0.16, { type: 'triangle', vol: 0.1, slide: 0.7 }); this.tone(380, 0.22, { type: 'triangle', vol: 0.1, slide: 0.75, delay: 0.16 }); break;
    }
  }

  /** a world opens on the map: the lock rattles, clicks open, and a bright chord rings */
  unlockWorld() {
    if (!this.soundOn) return;
    [0, 0.09, 0.18].forEach((d) => { this.noise(0.04, 0.25, 2600, 3); this.tone(900, 0.03, { type: 'square', vol: 0.03, delay: d }); });
    this.tone(1400, 0.05, { type: 'square', vol: 0.07, delay: 0.42 });
    this.noise(0.05, 0.2, 3500, 2);
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.5, { type: 'triangle', vol: 0.09, delay: 0.55 + i * 0.06 }));
  }

  /** a badge: a bright "ching" and a little run of notes up */
  medal() {
    if (!this.soundOn) return;
    [[1568, 1, 0.9], [3136, 0.35, 0.6], [4704, 0.15, 0.4]].forEach(([f, k, d]) => this.tone(f, d, { type: 'sine', vol: 0.12 * k, delay: 0.32 }));
    [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.1, delay: 0.42 + i * 0.06 }));
    this.noise(0.05, 0.12, 300, 1);
  }

  /** the decisive moment (time slows down before the last goal): a soft rising hum and a heartbeat */
  tension() {
    if (!this.soundOn) return;
    this.tone(98, 0.9, { type: 'sine', vol: 0.09, slide: 1.5 });
    this.tone(196, 0.9, { type: 'triangle', vol: 0.03, slide: 1.5 });
    this.tone(70, 0.14, { type: 'sine', vol: 0.16, slide: 0.7, delay: 0.05 });
    this.tone(70, 0.14, { type: 'sine', vol: 0.12, slide: 0.7, delay: 0.3 });
  }

  /** the n-th part of a chain reaction: the next note of a pentatonic scale, climbing octaves */
  chainNote(n: number) {
    if (!this.soundOn) return;
    const STEPS = [0, 2, 4, 7, 9];
    const k = n - 2;
    const semis = STEPS[k % 5] + 12 * Math.min(2, Math.floor(k / 5));
    this.tone(392 * 2 ** (semis / 12), 0.16, { type: 'triangle', vol: 0.09 });
  }

  fanfare() {
    if (!this.soundOn) return;
    const notes = [523, 659, 784, 1046, 784, 1046];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.55];
    notes.forEach((f, i) => {
      this.tone(f, i === 5 ? 0.6 : 0.16, { type: 'triangle', vol: 0.22, delay: times[i] });
      this.tone(f / 2, i === 5 ? 0.6 : 0.16, { type: 'sine', vol: 0.12, delay: times[i] });
    });
  }

  // ------------------------------------------------------------ music
  /** Which piece plays: a renderer theme index 0..9, or -1 for the title and menus. */
  theme = -1;
  private bus?: MusicBus;

  /** Turns the music on or off. Safe to call any time, as often as you like. */
  setMusic(on: boolean) {
    this.musicOn = on;
    clearInterval(this.musicTimer);
    if (!this.ctx || !this.musicGain) return;
    if (!on) { this.dropBus(0.5); return; }
    if (this.away) return;
    if (!this.bus) this.startBus();
    else this.nextBar = Math.max(this.nextBar, this.ctx.currentTime + 0.1);
    this.schedule();
    this.musicTimer = window.setInterval(() => this.schedule(), 200);
  }

  /**
   * Picks the piece for a world (renderer theme 0..9; -1 = title and menus).
   * Safe to call before the audio is unlocked, while music is off, or repeatedly:
   * the same theme is a no-op, a new one crossfades in about a second.
   */
  setTheme(theme: number) {
    const t = themeDef(theme).id;
    if (t === this.theme) return;
    this.theme = t;
    if (!this.bus || !this.ctx) return;
    this.dropBus(XFADE);
    this.startBus();
    if (this.musicOn && !this.away) this.schedule();
  }

  private startBus() {
    if (!this.ctx || !this.musicGain) return;
    const th = themeDef(this.theme);
    this.bus = makeBus(this.ctx, this.musicGain, th);
    const now = this.ctx.currentTime;
    this.bus.out.gain.setValueAtTime(0, now);
    this.bus.out.gain.linearRampToValueAtTime(th.level, now + XFADE);
    this.bar = 0;
    this.nextBar = now + 0.06;
  }

  private dropBus(fade: number) {
    const bus = this.bus, ctx = this.ctx;
    this.bus = undefined;
    if (!bus || !ctx) return;
    const now = ctx.currentTime;
    const g = bus.out.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + fade);
    const end = now + fade + 0.05;
    // disconnect once the fade has really finished (the context may be suspended meanwhile)
    const later = () => (ctx.currentTime >= end ? bus.close() : window.setTimeout(later, 400));
    window.setTimeout(later, (fade + 0.1) * 1000);
  }

  private schedule() {
    if (!this.ctx || !this.bus) return;
    const th = themeDef(this.theme);
    const until = this.ctx.currentTime + 1.2;
    while (this.nextBar < until) {
      playBar(this.ctx, this.bus, th, this.bar, this.nextBar);
      this.nextBar += barSec(th);
      this.bar++;
    }
  }
}

/** Crossfade time between pieces, in seconds. */
const XFADE = 1;

/** Per-voice loudness, so note `vol`s in music.ts can stay in a 0..1 range. */
const VOICE_GAIN: Record<Voice, number> = {
  pluck: 0.3, celesta: 0.3, bell: 0.32, glass: 0.26, chime: 0.3, pad: 0.1, swell: 0.12, flute: 0.26,
  mallet: 0.42, bass: 0.6, organ: 0.16, blip: 0.24, tick: 0.5, wave: 0.6,
};

/** A piece's private output: dry path plus an optional echo, faded as a whole. */
export interface MusicBus { input: GainNode; out: GainNode; close(): void }

export function makeBus(ctx: BaseAudioContext, dest: AudioNode, th: ThemeDef): MusicBus {
  const input = ctx.createGain();
  const out = ctx.createGain();
  input.connect(out);
  const nodes: AudioNode[] = [input, out];
  if (th.delay) {
    const d = ctx.createDelay(2);
    d.delayTime.value = th.delay.beats * beatSec(th);
    const fb = ctx.createGain();
    fb.gain.value = th.delay.feedback;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    const wet = ctx.createGain();
    wet.gain.value = th.delay.mix;
    input.connect(d);
    d.connect(lp).connect(fb).connect(d);
    d.connect(wet).connect(out);
    nodes.push(d, fb, lp, wet);
  }
  out.connect(dest);
  return { input, out, close: () => nodes.forEach((n) => n.disconnect()) };
}

/** Schedules every note of one bar of a piece, starting at context time t0. */
export function playBar(ctx: BaseAudioContext, bus: MusicBus, th: ThemeDef, bar: number, t0: number) {
  const spb = beatSec(th);
  for (const ev of composeBar(th, bar)) synthNote(ctx, bus.input, ev, t0 + ev.beat * spb, spb);
}

const noiseBufs = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuf(ctx: BaseAudioContext) {
  let b = noiseBufs.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0);
    const r = mulberry(12345);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    noiseBufs.set(ctx, b);
  }
  return b;
}

/**
 * One note. Every gain starts and ends at (almost) zero, so nothing clicks.
 * `dur` is in beats; `spb` is seconds per beat.
 */
export function synthNote(ctx: BaseAudioContext, dest: AudioNode, ev: NoteEv, t: number, spb: number) {
  const f = midiHz(ev.midi);
  const peak = ev.vol * VOICE_GAIN[ev.voice];
  const dur = ev.dur * spb;
  const g = ctx.createGain();
  g.connect(dest);
  const osc = (type: OscillatorType, freq: number, to: AudioNode, end: number, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    o.connect(to);
    o.start(t);
    o.stop(end + 0.02);
    return o;
  };
  /** attack, then an exponential fade to silence */
  const strike = (gain: GainNode, p: number, att: number, decay: number) => {
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(p, t + att);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + att + decay);
    gain.gain.linearRampToValueAtTime(0, t + att + decay + 0.01);
    return t + att + decay + 0.01;
  };
  /** attack, hold, release */
  const sustain = (gain: GainNode, p: number, att: number, rel: number) => {
    att = Math.min(att, dur * 0.6);
    rel = Math.min(rel, dur * 0.4);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(p, t + att);
    gain.gain.setValueAtTime(p, t + dur - rel);
    gain.gain.linearRampToValueAtTime(0, t + dur);
    return t + dur;
  };
  /** an extra partial with its own (shorter) decay, into the note's gain */
  const partial = (ratio: number, k: number, decay: number) => {
    const pg = ctx.createGain();
    pg.connect(g);
    const end = strike(pg, k, 0.004, decay);
    osc('sine', f * ratio, pg, end);
  };
  switch (ev.voice) {
    case 'pluck': {
      const end = strike(g, peak, 0.006, Math.max(0.3, dur * 1.1));
      osc('triangle', f, g, end);
      break;
    }
    case 'celesta': {
      const end = strike(g, peak, 0.003, Math.max(0.8, dur * 1.2));
      osc('sine', f, g, end);
      partial(4, 0.25, 0.15);
      break;
    }
    case 'bell': {
      const end = strike(g, peak, 0.005, Math.max(1.2, dur * 1.2));
      osc('sine', f, g, end);
      partial(2, 0.3, 0.6);
      partial(3.01, 0.1, 0.3);
      break;
    }
    case 'glass': {
      const end = strike(g, peak, 0.003, Math.max(1.6, dur));
      osc('sine', f, g, end);
      partial(2.76, 0.35, 0.7);
      partial(5.4, 0.12, 0.25);
      break;
    }
    case 'chime': {
      const end = strike(g, peak, 0.004, Math.max(2.2, dur));
      osc('sine', f, g, end);
      partial(0.5, 0.35, 2);
      partial(2, 0.4, 1);
      partial(2.4, 0.22, 0.7);
      partial(3, 0.12, 0.4);
      break;
    }
    case 'pad': case 'swell': {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = ev.voice === 'pad' ? 1100 : 800;
      lp.Q.value = 0.4;
      lp.connect(g);
      const end = ev.voice === 'pad' ? sustain(g, peak, 0.9, 1.2) : sustain(g, peak, dur * 0.55, dur * 0.4);
      osc('sawtooth', f, lp, end, -7);
      osc('sawtooth', f, lp, end, 7);
      break;
    }
    case 'flute': {
      const end = sustain(g, peak, 0.09, 0.25);
      const o = osc('sine', f, g, end);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.2;
      const depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(0, t + 0.25);
      depth.gain.linearRampToValueAtTime(f * 0.007, t + 0.7);
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(end + 0.02);
      partial(2, 0.06, Math.max(0.2, dur));
      break;
    }
    case 'mallet': {
      const end = strike(g, peak, 0.003, 0.45);
      osc('sine', f, g, end);
      partial(4, 0.22, 0.06);
      break;
    }
    case 'bass': {
      const end = strike(g, peak, 0.012, Math.max(0.3, dur));
      osc('sine', f, g, end);
      partial(2, 0.12, Math.max(0.2, dur * 0.5));
      break;
    }
    case 'organ': {
      const end = sustain(g, peak, 0.012, 0.06);
      osc('sine', f, g, end);
      const g2 = ctx.createGain();
      g2.gain.value = 0.35;
      g2.connect(g);
      osc('triangle', f * 2, g2, end);
      break;
    }
    case 'blip': {
      const end = strike(g, peak, 0.004, Math.max(0.18, dur));
      osc('triangle', f, g, end);
      break;
    }
    case 'tick': case 'wave': {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf(ctx);
      const flt = ctx.createBiquadFilter();
      src.connect(flt).connect(g);
      let end: number;
      if (ev.voice === 'tick') {
        flt.type = 'bandpass';
        flt.frequency.value = f;
        flt.Q.value = 6;
        end = strike(g, peak, 0.001, 0.035);
      } else {
        src.loop = true;
        flt.type = 'lowpass';
        flt.Q.value = 0.3;
        flt.frequency.setValueAtTime(f * 0.5, t);
        flt.frequency.linearRampToValueAtTime(f * 1.6, t + dur * 0.45);
        flt.frequency.linearRampToValueAtTime(f * 0.4, t + dur);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(peak, t + dur * 0.45);
        g.gain.linearRampToValueAtTime(0, t + dur);
        end = t + dur;
      }
      src.start(t, (ev.midi * 0.137) % 1.5);
      src.stop(end + 0.02);
      break;
    }
  }
}

export const audio = new Audio();

if (typeof window !== 'undefined') {
  const away = () => document.hidden || !document.hasFocus();
  const check = () => (away() ? audio.pause() : audio.resume());
  document.addEventListener('visibilitychange', check);
  window.addEventListener('blur', () => audio.pause());
  window.addEventListener('focus', check);
  window.addEventListener('pagehide', () => audio.pause());
  window.addEventListener('pageshow', check);
}
if (import.meta.env?.DEV && typeof window !== 'undefined') (window as any).__audio = audio;
