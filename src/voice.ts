import { getLang } from './i18n';
import { store } from './storage';
import { audio } from './audio';

/**
 * Chispa's voice: the device's own speech synthesis (works offline, nothing is
 * sent anywhere). Great for kids who are still learning to read fast.
 */
const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => { voices = synth?.getVoices() ?? []; };
loadVoices();
synth?.addEventListener?.('voiceschanged', loadVoices);

export const voiceAvailable = () => !!synth;
export const voiceOn = () => !!synth && store().voice;

function pickVoice(lang: string) {
  const prefs = lang === 'es' ? ['es-AR', 'es-419', 'es-US', 'es-MX', 'es'] : lang === 'pt' ? ['pt-BR', 'pt'] : lang === 'fr' ? ['fr-FR', 'fr-CA', 'fr'] : lang === 'it' ? ['it-IT', 'it'] : ['en-GB', 'en-US', 'en'];
  // only voices that run on the device: some browsers also offer online voices (e.g. Chrome's
  // "Google …"), which would send what Chispa says, the child's name included, to a server
  const local = voices.filter((x) => x.localService);
  for (const p of prefs) {
    const v = local.find((x) => x.lang.replace('_', '-').startsWith(p));
    if (v) return v;
  }
  return undefined;
}

/** strips emoji and symbols that speech engines read out loud ("rocket", "light bulb"…) */
function clean(text: string) {
  return text
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/gu, '')
    .replace(/[↺↻＋⭐]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speak(text: string, force = false) {
  if (!synth || (!force && !voiceOn())) return;
  const t = clean(text);
  if (!t) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(t);
  const lang = getLang();
  u.lang = lang === 'es' ? 'es-AR' : lang === 'pt' ? 'pt-BR' : lang === 'fr' ? 'fr-FR' : lang === 'it' ? 'it-IT' : 'en-US';
  const v = pickVoice(lang);
  // the list of voices is known and none of them is on the device for this language: stay quiet
  if (!v && voices.length) return;
  if (v) u.voice = v;
  u.rate = 1;
  u.pitch = 1.25; // a little higher: Chispa is a small robot
  // the music steps back while Chispa talks, so the words come through
  u.onstart = () => audio.duck(true);
  u.onend = u.onerror = () => audio.duck(false);
  synth.speak(u);
}

export function stopSpeaking() { synth?.cancel(); audio.duck(false); }

// Chispa stops talking as soon as the player leaves the app
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeaking(); });
