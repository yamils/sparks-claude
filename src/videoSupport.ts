/**
 * Whether this device can record the board as a video (the "Grabar" buttons, the clip of the
 * decisive moment and the recorded slow-motion replay).
 *
 * It needs canvas.captureStream() and MediaRecorder with a format it can write. Some places lack
 * one of them (older iPhones, some in-app browsers, the iPhone app's web view on older iOS), and
 * in others they exist but fail when used. Instead of a button that breaks, the buttons are not
 * shown: when the check says no, or once a recording has failed on this device (remembered, so
 * the buttons stay hidden on the next visits too).
 */

/** the formats tried, best first: MP4 (H.264) is what WhatsApp and most apps take; WebM where that's all there is */
export const VIDEO_TYPES = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];

const BROKEN_KEY = 'taller.noVideo';
let brokenNow = false;

type Win = { MediaRecorder?: unknown; HTMLCanvasElement?: { prototype?: { captureStream?: unknown } }; localStorage?: Storage };

/** the MediaRecorder of this browser, if it has a usable one */
export function recorderClass(w: Win | undefined = typeof window !== 'undefined' ? (window as unknown as Win) : undefined): typeof MediaRecorder | null {
  try {
    const MR = w?.MediaRecorder as typeof MediaRecorder | undefined;
    return typeof MR === 'function' ? MR : null;
  } catch { return null; }
}

/** the format to record in: '' lets the browser choose (when it can't be asked); null: none it can write */
export function videoType(MR: typeof MediaRecorder): string | null {
  try {
    if (typeof MR.isTypeSupported !== 'function') return '';
    return VIDEO_TYPES.find((t) => MR.isTypeSupported(t)) ?? null;
  } catch { return null; }
}

/** whether the "record a video" buttons should be offered on this device */
export function canRecordVideo(w: Win | undefined = typeof window !== 'undefined' ? (window as unknown as Win) : undefined): boolean {
  if (brokenNow) return false;
  try { if (w?.localStorage?.getItem(BROKEN_KEY) === '1') return false; } catch { /* no storage: just check */ }
  const MR = recorderClass(w);
  if (!MR) return false;
  try { if (typeof w?.HTMLCanvasElement?.prototype?.captureStream !== 'function') return false; } catch { return false; }
  return videoType(MR) !== null;
}

/** a recording failed here: stop offering it (now and on the next visits) */
export function markVideoBroken(w: Win | undefined = typeof window !== 'undefined' ? (window as unknown as Win) : undefined) {
  brokenNow = true;
  try { w?.localStorage?.setItem(BROKEN_KEY, '1'); } catch { /* remembered for this visit only */ }
}

/** (tests) forget a failed recording */
export function resetVideoSupport(w?: Win) {
  brokenNow = false;
  try { w?.localStorage?.removeItem(BROKEN_KEY); } catch { /* nothing to forget */ }
}
