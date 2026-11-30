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
import { loadLevels } from './levels/load';
import { playLevel, titleScreen } from './ui/screens';
import { applyLook, celebrate } from './ui/look';
import { onUnlock } from './achievements';
import { playIntro } from './ui/intro';
import './ui/device';
import { isNative } from './native';
import { startWellbeing } from './ui/breaks';

const s = load();
setLang(s.lang);
audio.soundOn = s.sound;
audio.musicOn = s.music;
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
applyLook();
onUnlock(celebrate);
// healthy breaks: play time per day (on this device only), break suggestions, optional daily limit
startWellbeing();

// Deep links (also used by automated screenshot checks): ?level=w1-1[&solution=1]
const params = new URLSearchParams(location.search);
const id = params.get('level');
// the opening animation plays once per launch (not for deep links used by tests)
if (id) {
  // the level data is not part of the first download (see levels/load.ts)
  void loadLevels().then(({ levelById }) => {
    const lv = levelById(id);
    if (!lv) return titleScreen();
    if (params.get('solution')) store().drafts[lv.id] = lv.solution ?? [];
    playLevel(lv);
  });
} else playIntro(titleScreen);

// the Android app already has every file inside it: no service worker there
if ('serviceWorker' in navigator && import.meta.env.PROD && !isNative()) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
