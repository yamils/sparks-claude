// fonts are bundled with the game (offline, nothing requested from third parties); both are SIL OFL
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './style.css';
import { audio } from './audio';
import { setLang } from './i18n';
import { load, store } from './storage';
import { levelById } from './levels';
import { playLevel, titleScreen } from './ui/screens';
import { applyLook, celebrate } from './ui/notebook';
import { onUnlock } from './achievements';
import { playIntro } from './ui/intro';
import './ui/device';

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
const start = () => {
  if (lv) {
    if (params.get('solution')) store().drafts[lv.id] = lv.solution ?? [];
    playLevel(lv);
  } else titleScreen();
};
// the opening animation plays once per launch (not for deep links used by tests)
if (lv) start(); else playIntro(start);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
