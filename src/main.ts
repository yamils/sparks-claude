import './style.css';
import { audio } from './audio';
import { setLang } from './i18n';
import { load, store } from './storage';
import { levelById } from './levels';
import { playLevel, titleScreen } from './ui/screens';
import { applyLook, celebrate } from './ui/notebook';
import { onUnlock } from './achievements';

const s = load();
setLang(s.lang);
audio.soundOn = s.sound;
audio.musicOn = s.music;
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
applyLook();
onUnlock(celebrate);

// Deep links (also used by automated screenshot checks): ?level=w1-1[&solution=1]
const params = new URLSearchParams(location.search);
const id = params.get('level');
const lv = id ? levelById(id) : undefined;
if (lv) {
  if (params.get('solution')) store().drafts[lv.id] = lv.solution ?? [];
  playLevel(lv);
} else titleScreen();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
