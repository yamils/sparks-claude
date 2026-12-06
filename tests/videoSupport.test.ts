import { afterEach, describe, expect, it } from 'vitest';
import { canRecordVideo, markVideoBroken, resetVideoSupport, videoType } from '../src/videoSupport';

/** a pretend window: which parts of video recording it has */
function win(o: { mr?: boolean; types?: string[] | 'ask-none' | 'no-ask' | 'throws'; capture?: boolean } = {}) {
  const store = new Map<string, string>();
  class MR {
    static isTypeSupported = o.types === 'no-ask' ? undefined : (t: string) => {
      if (o.types === 'throws') throw new Error('nope');
      return o.types === 'ask-none' ? false : (o.types ?? ['video/webm']).includes(t);
    };
  }
  return {
    MediaRecorder: o.mr === false ? undefined : MR,
    HTMLCanvasElement: { prototype: o.capture === false ? {} : { captureStream() { return {}; } } },
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } } as unknown as Storage,
  };
}

afterEach(() => resetVideoSupport());

describe('recording videos only where the device can', () => {
  it('offers it with captureStream, MediaRecorder and a format it can write', () => {
    expect(canRecordVideo(win())).toBe(true);
    // a browser that can't be asked about formats picks one itself
    expect(canRecordVideo(win({ types: 'no-ask' }))).toBe(true);
  });
  it('hides it without MediaRecorder, without captureStream (e.g. the iPhone app) or with no format', () => {
    expect(canRecordVideo(win({ mr: false }))).toBe(false);
    expect(canRecordVideo(win({ capture: false }))).toBe(false);
    expect(canRecordVideo(win({ types: 'ask-none' }))).toBe(false);
    expect(canRecordVideo(win({ types: 'throws' }))).toBe(false);
    expect(canRecordVideo(undefined)).toBe(false);
    expect(canRecordVideo({} as any)).toBe(false);
  });
  it('MP4 first, WebM when that is all there is', () => {
    expect(videoType(win({ types: ['video/webm', 'video/mp4'] }).MediaRecorder as any)).toBe('video/mp4');
    expect(videoType(win({ types: ['video/webm;codecs=vp8', 'video/webm'] }).MediaRecorder as any)).toBe('video/webm;codecs=vp8');
  });
  it('once a recording failed, the buttons stay hidden (also on the next visit)', () => {
    const w = win();
    markVideoBroken(w);
    expect(canRecordVideo(w)).toBe(false);
    resetVideoSupport();
    // a new visit: the device remembers
    expect(canRecordVideo(w)).toBe(false);
    resetVideoSupport(w);
    expect(canRecordVideo(w)).toBe(true);
  });
});
