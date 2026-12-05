import { audio } from '../audio';
import { store } from '../storage';

/**
 * The opening animation's sounds (src/ui/intro.ts), synthesized like every other sound in the
 * game. Each sound is tied to a moment of the picture:
 *  - the machine: the ball rolling on the wooden ramp, its bounces, each domino's clack climbing a
 *    scale (as chain reactions sound in the game), the button, the spark running along the cable,
 *    the bulb's "ding" and the swell of its light;
 *  - the ending: a bright "ta-da" as the burst opens, Chispa's jump and landing, the logo's stamp
 *    with its sparks, the tagline's pop and the glint on the letters;
 *  - the iris closing: a slide whistle going down, as in the old cartoons.
 * All of it goes through one gain, so a tap that skips the intro fades it out at once.
 * Silent when the player turned sound off, or while the browser has not allowed sound yet.
 */
export interface IntroCues {
  /** the burst with Chispa and the logo starts at t0 (seconds from the start of the intro) */
  t0: number;
  /** the machine's timeline, for the full version */
  machine?: { tStart: number; T1: number; T2: number; T3: number; THIT: number; starts: number[]; fall: number; tPress: number; tLamp: number };
}

type Ctx = AudioContext;

export function introSound(cues: IntroCues) {
  const off = { stop() {}, iris() {} };
  if (!store().sound) return off;
  const ctx = audio.ready();
  if (!ctx || !audio.master) return off;
  const born = performance.now();
  const bus = ctx.createGain();
  bus.gain.value = 1.2;
  bus.connect(audio.master);
  let scheduled = false, stopped = false;

  const schedule = () => {
    if (scheduled || stopped || ctx.state !== 'running') return;
    scheduled = true;
    // intro time → audio time; what is already past (the context woke up late) is left out
    const base = ctx.currentTime - (performance.now() - born) / 1000;
    const S = synth(ctx, bus, base, ctx.currentTime);
    if (cues.machine) machineSounds(S, cues.machine, cues.t0);
    endingSounds(S, cues.t0);
  };
  if (ctx.state === 'running') schedule();
  else {
    // the Android app wakes the context in a moment; a browser waits for a tap (then it stays silent)
    const wake = () => schedule();
    ctx.addEventListener?.('statechange', wake, { once: true });
  }

  return {
    /** the intro was skipped or ended: everything still to come fades out */
    stop() {
      stopped = true;
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0, t + 0.12);
      setTimeout(() => bus.disconnect(), 400);
    },
    /** the iris closing: a slide whistle down and a soft pop */
    iris() {
      // a tap that skipped the intro may also be what lets a browser play sound
      if (ctx.state !== 'running') void ctx.resume().catch(() => {});
      const out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(audio.master!);
      const S = synth(ctx, out, ctx.currentTime, ctx.currentTime);
      S.tone(0.01, 1250, 0.5, { type: 'sine', vol: 0.11, slide: 0.28, vibrato: 9 });
      S.tone(0.5, 140, 0.12, { type: 'sine', vol: 0.16, slide: 0.6 });
      S.noise(0.5, 0.06, 0.12, 900, 1.2);
      setTimeout(() => out.disconnect(), 1500);
    },
  };
}

/** the machine (full version) */
function machineSounds(S: Synth, m: NonNullable<IntroCues['machine']>, t0: number) {
  // the paper slides in
  S.noise(0, 0.35, 0.05, 700, 0.5, 2200);
  // the ball rolls on the wooden ramp: a low rumble that grows as it speeds up
  S.roll(m.tStart, m.T1 - m.tStart);
  // it lands and bounces (rubber), then knocks the first domino (wood)
  S.tone(m.T2, 230, 0.16, { type: 'sine', vol: 0.2, slide: 1.6 });
  S.noise(m.T2, 0.05, 0.12, 300, 1);
  S.tone(m.T3, 260, 0.12, { type: 'sine', vol: 0.11, slide: 1.5 });
  S.knock(m.THIT, 0.16);
  // each domino lands on the next one: a clack and the next note of the scale
  const SCALE = [392, 440, 494, 587, 659];
  m.starts.forEach((_, i) => {
    const at = i < m.starts.length - 1 ? m.starts[i + 1] : m.tPress;
    S.knock(at, 0.12);
    S.tone(at, SCALE[i % SCALE.length], 0.16, { type: 'triangle', vol: 0.1 });
  });
  // the button, the spark along the cable, the bulb
  S.tone(m.tPress, 600, 0.05, { type: 'square', vol: 0.06 });
  S.tone(m.tPress + 0.06, 900, 0.08, { type: 'square', vol: 0.06 });
  S.tone(m.tPress, 140, m.tLamp - m.tPress + 0.05, { type: 'sawtooth', vol: 0.035, slide: 5 });
  S.noise(m.tPress, m.tLamp - m.tPress, 0.05, 5000, 2);
  S.bell(m.tLamp, 1046, 0.16);
  // its light grows over the whole screen
  S.noise(m.tLamp, t0 - m.tLamp + 0.15, 0.12, 500, 0.6, 5000, true);
  S.tone(m.tLamp, 392, t0 - m.tLamp + 0.1, { type: 'sine', vol: 0.05, slide: 2, attack: t0 - m.tLamp });
}

/** the burst, Chispa and the logo (both versions; times follow the CSS in src/style.css) */
function endingSounds(S: Synth, t0: number) {
  // ta-da: a bright chord with a soft shimmer as the burst opens
  [523, 659, 784, 1046].forEach((f, i) => S.tone(t0 + i * 0.025, f, 1.1, { type: 'triangle', vol: 0.07, attack: 0.03 }));
  S.tone(t0, 262, 1.1, { type: 'sine', vol: 0.1, attack: 0.03 });
  S.noise(t0, 0.9, 0.05, 6000, 0.7);
  // Chispa jumps in (boing up) and lands (squash)
  S.tone(t0 + 0.06, 200, 0.36, { type: 'triangle', vol: 0.12, slide: 3.2 });
  S.tone(t0 + 0.58, 330, 0.13, { type: 'sine', vol: 0.12, slide: 0.55 });
  // the logo is stamped (lands at 55 % of its 0.55 s animation, which starts at t0 + 0.4) with its sparks
  const stamp = t0 + 0.4 + 0.3;
  S.tone(stamp, 120, 0.22, { type: 'sine', vol: 0.26, slide: 0.6 });
  S.noise(stamp, 0.09, 0.2, 380, 0.9);
  [1568, 2093, 1760, 2637, 2349, 3136].forEach((f, i) => S.tone(stamp + 0.04 + i * 0.04, f, 0.14, { type: 'sine', vol: 0.045 }));
  // the tagline pops in, the glint runs over the letters
  S.tone(t0 + 0.92, 880, 0.09, { type: 'triangle', vol: 0.09, slide: 1.5 });
  S.tone(t0 + 1.1, 2000, 0.5, { type: 'sine', vol: 0.03, slide: 2, attack: 0.15 });
}

type Synth = ReturnType<typeof synth>;

/** tiny synth on `dest`; times are intro seconds (base = the audio time of the intro's start) */
function synth(ctx: Ctx, dest: AudioNode, base: number, now: number) {
  const when = (at: number) => base + at;
  const past = (at: number, dur: number) => when(at) + dur < now;

  const tone = (at: number, f: number, dur: number, o: { type?: OscillatorType; vol?: number; slide?: number; attack?: number; vibrato?: number } = {}) => {
    if (past(at, dur)) return;
    const t = Math.max(now, when(at));
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f * o.slide), t + dur);
    if (o.vibrato) {
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = o.vibrato; depth.gain.value = f * 0.03;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    const a = o.attack ?? 0.008;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol ?? 0.2, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.02));
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  };

  let white: AudioBuffer | undefined;
  const whiteNoise = () => {
    if (!white) {
      white = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = white.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return white;
  };

  /** filtered noise; with `to` the filter sweeps there; `swell` = fade in instead of out */
  const noise = (at: number, dur: number, vol: number, freq: number, q: number, to?: number, swell = false) => {
    if (past(at, dur)) return;
    const t = Math.max(now, when(at));
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = whiteNoise();
    f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    if (swell) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    else { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  };

  /** a wooden knock: a short click and a hollow body */
  const knock = (at: number, vol: number) => {
    noise(at, 0.045, vol * 1.6, 1900, 2.2);
    tone(at, 210, 0.07, { type: 'triangle', vol: vol * 0.7, slide: 0.8 });
  };

  /** a small bell: a few partials that ring on */
  const bell = (at: number, f: number, vol: number) => {
    [[1, 1, 1.4], [2, 0.4, 0.9], [2.76, 0.25, 0.6], [5.4, 0.08, 0.3]].forEach(([k, v, d]) => tone(at, f * k, d, { type: 'sine', vol: vol * v }));
  };

  /** the ball rolling on wood: low noise, trembling, louder and brighter as it speeds up */
  const roll = (at: number, dur: number) => {
    if (past(at, dur)) return;
    const t = Math.max(now, when(at)), end = when(at) + dur;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), trem = ctx.createGain();
    src.buffer = whiteNoise();
    f.type = 'lowpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(900, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, end - 0.02); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.05);
    // the wobble of a ball rolling over the grain, faster as it goes
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.setValueAtTime(9, t); lfo.frequency.exponentialRampToValueAtTime(30, end);
    depth.gain.value = 0.5; trem.gain.value = 0.6;
    lfo.connect(depth).connect(trem.gain);
    src.connect(f).connect(trem).connect(g).connect(dest);
    src.start(t); src.stop(end + 0.1);
    lfo.start(t); lfo.stop(end + 0.1);
  };

  return { tone, noise, knock, bell, roll };
}
