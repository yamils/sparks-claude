import type { FxEvent, Material } from './core/simulation';

/**
 * All sound is synthesized with WebAudio: no audio files to license, tiny
 * download, works offline.
 */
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
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.master);
    }
    if (this.away) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.setMusic(this.musicOn);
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

  ui(kind: 'click' | 'pick' | 'drop' | 'error' | 'whoosh') {
    if (!this.soundOn) return;
    switch (kind) {
      case 'click': this.tone(880, 0.06, { type: 'triangle', vol: 0.15 }); break;
      case 'pick': this.tone(520, 0.08, { type: 'triangle', vol: 0.18, slide: 1.5 }); break;
      case 'drop': this.tone(300, 0.1, { type: 'triangle', vol: 0.2, slide: 0.7 }); this.noise(0.05, 0.15, 800); break;
      case 'error': this.tone(200, 0.15, { type: 'square', vol: 0.08 }); this.tone(160, 0.2, { type: 'square', vol: 0.08, delay: 0.1 }); break;
      case 'whoosh': this.noise(0.35, 0.25, 600, 0.6); break;
    }
  }

  hit(material: Material | undefined, power: number) {
    if (!this.soundOn) return;
    const v = Math.min(0.35, 0.04 + power * 0.025);
    switch (material) {
      case 'rubber': this.tone(260 + power * 12, 0.16, { type: 'sine', vol: v, slide: 1.6 }); break;
      case 'steel': this.tone(1400, 0.25, { type: 'triangle', vol: v * 0.6 }); this.tone(2100, 0.18, { vol: v * 0.3 }); this.noise(0.04, v, 3000); break;
      case 'wood': this.noise(0.06, v * 1.6, 700, 2); this.tone(180, 0.06, { type: 'triangle', vol: v * 0.6 }); break;
      case 'balloon': this.tone(140, 0.12, { vol: v * 0.8, slide: 1.3 }); break;
      case 'plant': this.noise(0.05, v, 1500, 3); break;
      case 'fur': this.tone(170, 0.08, { type: 'sine', vol: v * 0.7, slide: 0.7 }); break;
      case 'glass': this.tone(1900, 0.12, { type: 'sine', vol: v * 0.5 }); this.tone(2850, 0.08, { type: 'sine', vol: v * 0.25 }); break;
      case 'water': this.tone(700, 0.06, { type: 'sine', vol: v * 0.4, slide: 1.8 }); break;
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
  /** A gentle generative tune in C major pentatonic over I–vi–IV–V. */
  setMusic(on: boolean) {
    this.musicOn = on;
    clearInterval(this.musicTimer);
    if (!on || !this.ctx || this.away) return;
    this.nextBar = this.ctx.currentTime + 0.1;
    this.musicTimer = window.setInterval(() => this.schedule(), 200);
  }

  private schedule() {
    if (!this.ctx || !this.musicGain) return;
    const beat = 0.42;
    while (this.nextBar < this.ctx.currentTime + 1.2) {
      const chords = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
      const ch = chords[this.bar % 4];
      const scale = [523, 587, 659, 784, 880, 1046];
      const t0 = this.nextBar - this.ctx.currentTime;
      // bass + soft chord
      this.tone(ch[0] / 2, beat * 3.6, { type: 'sine', vol: 0.5, delay: t0, dest: this.musicGain });
      ch.forEach((f) => this.tone(f, beat * 3.8, { type: 'triangle', vol: 0.12, delay: t0, dest: this.musicGain }));
      // sparse melody
      for (let i = 0; i < 4; i++) {
        if (Math.random() < 0.55) {
          const f = scale[Math.floor(Math.random() * scale.length)];
          this.tone(f, beat * 0.9, { type: 'sine', vol: 0.18, delay: t0 + i * beat, dest: this.musicGain });
        }
      }
      this.nextBar += beat * 4;
      this.bar++;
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
