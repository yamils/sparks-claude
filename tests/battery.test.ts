import { describe, expect, it } from 'vitest';
import { LITE_DPR, SLOW_FRAME_MS, noteFrame, renderPrefs, slowFromFrames, startFrameProbe, typicalFrame } from '../src/render/prefs';
import { slowHint } from '../src/ui/battery';
import { load } from '../src/storage';

describe('battery saver: slow-device detection', () => {
  it('60 fps is not slow, 20 fps is, alternating 16/33 ms frames are borderline-slow', () => {
    expect(slowFromFrames(Array(120).fill(16.7))).toBe(false);
    expect(slowFromFrames(Array(40).fill(50))).toBe(true);
    expect(typicalFrame(Array.from({ length: 100 }, (_, i) => (i % 2 ? 16.7 : 33.4)))).toBeGreaterThan(SLOW_FRAME_MS - 1);
  });
  it('a few hiccups and pauses do not make a fast device slow', () => {
    const gaps = [...Array(100).fill(16.7), 120, 140, 200, 900, 5000];
    expect(slowFromFrames(gaps)).toBe(false);
  });
  it('too few frames: no verdict of slowness', () => {
    expect(slowFromFrames(Array(5).fill(80))).toBe(false);
  });
  it('the probe watches ~2 s of frames after a warm-up, then answers once', () => {
    let verdict: boolean | null = null;
    let calls = 0;
    startFrameProbe((slow) => { verdict = slow; calls++; });
    let t = 1000;
    for (let i = 0; i < 200; i++) { noteFrame(t); t += 40; }
    expect(verdict).toBe(true);
    for (let i = 0; i < 50; i++) { noteFrame(t); t += 40; }
    expect(calls).toBe(1);
  });
  it('hints: few cores AND little memory', () => {
    expect(slowHint({ hardwareConcurrency: 4, deviceMemory: 2 })).toBe(true);
    expect(slowHint({ hardwareConcurrency: 8, deviceMemory: 2 })).toBe(false);
    expect(slowHint({ hardwareConcurrency: 4 })).toBe(false);
    expect(slowHint(undefined)).toBe(false);
  });
  it('lite only lowers the canvas resolution cap', () => {
    expect(LITE_DPR).toBeLessThan(2);
    expect(renderPrefs.lite).toBe(false);
  });
  it('old saves get the automatic battery mode; bad values are fixed', () => {
    const mem: Record<string, string> = {
      'chispa.players.v1': JSON.stringify({ current: 'p1', ids: ['p1'] }),
      'chispa.save.v1:p1': JSON.stringify({ lang: 'es', stars: { 'w1-1': 2 } }),
    };
    (globalThis as any).localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; }, removeItem: (k: string) => { delete mem[k]; } };
    expect(load().battery).toBe('auto');
    expect(load().otherWay).toEqual({});
    mem['chispa.save.v1:p1'] = JSON.stringify({ battery: 'turbo' });
    expect(load().battery).toBe('auto');
    mem['chispa.save.v1:p1'] = JSON.stringify({ battery: 'on' });
    expect(load().battery).toBe('on');
    delete (globalThis as any).localStorage;
  });
});
