import { audio } from '../audio';
import { L, T, getLang, setLang } from '../i18n';
import { WORLDS } from '../levels/worlds';
import { BREAK_CHOICES, DAILY_CHOICES, deviceSettings, freshStart, isAdult, resetProgress, save, setDeviceSetting, store, type BatteryMode } from '../storage';
import { loadLevels } from '../levels/load';
import { playToday } from '../wellbeing';
import { fmtTime } from '../familyReport';
import { LEARNED_TAB, learnedPanel } from './familyPanel';
import { applyBattery, batteryActive } from './battery';
import { speak, voiceAvailable } from '../voice';
import { buzz, canVibrate } from '../haptics';
import { applyLook } from './look';
import { adultGate, openExternal } from './gate';
import { confirmBox, h, modal } from './dom';
import { inGame, titleScreen, worldsScreen } from './screens';

// Settings and the families section (loaded the first time one of them opens).

// ------------------------------------------------------------------ settings
const W = {
  tab: { es: 'Pausas', en: 'Breaks' },
  breakEvery: { es: 'Proponer una pausa cada', en: 'Suggest a break every' },
  daily: { es: 'Límite diario', en: 'Daily limit' },
  off: { es: 'No', en: 'Off' },
  adultNoBreaks: { es: 'En los perfiles de grandes no hay pausas sugeridas ni límite diario. Los perfiles de chicos los siguen teniendo.', en: 'Grown-up profiles get no break suggestions and no daily limit. Kid profiles still do.' },
  breakHelp: { es: 'Chispa propone una pausa en un buen momento (al ganar o al volver a un menú), nunca en medio de una prueba. Siempre se puede seguir un ratito.', en: 'Spark suggests a break at a good moment (after a win or back at a menu), never in the middle of a run. Kids can always keep going a bit.' },
  dailyHelp: { es: 'Al llegar al límite, Chispa se despide hasta mañana. Solo un adulto puede seguir hoy. No se pierde nada.', en: 'When the limit is reached, Spark says goodbye until tomorrow. Only a grown-up can continue today. Nothing is lost.' },
  today: { es: 'Hoy jugó {t}.', en: 'Played {t} today.' },
};
const w = (k: keyof typeof W, vars: Record<string, string> = {}) => L(W[k]).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');

export function settingsModal(tab = 0) {
  const s = store();
  let close = () => {};
  const reopen = () => { close(); settingsModal(tab); };
  const seg = (label: string, opts: [string, string][], val: string, onPick: (v: string) => void) => {
    const row = h('div', { class: 'seg' });
    for (const [v, txt] of opts) {
      row.append(h('button', { class: `btn small ${v === val ? 'primary' : ''}`, onclick: () => { onPick(v); reopen(); } }, txt));
    }
    return h('div', { class: 'setting' }, h('span', {}, label), row);
  };
  const onOff = (label: string, val: boolean, set: (v: boolean) => void) => seg(label, [['1', T('on')], ['0', T('off')]], val ? '1' : '0', (v) => set(v === '1'));
  const pages: [string, () => HTMLElement[]][] = [
    [T('tabGeneral'), () => [
      (() => {
        const inp = h('input', { class: 'nameinput small', maxlength: 18, value: s.profile.name, 'aria-label': T('yourName'), placeholder: T('namePlaceholder') }) as HTMLInputElement;
        inp.addEventListener('change', () => { s.profile.name = inp.value.trim().slice(0, 18); save(); });
        return h('div', { class: 'setting' }, h('span', {}, T('yourName')), inp);
      })(),
      ...(getLang() === 'es' ? [seg(T('howCallYou'), [['o', T('iAmO')], ['a', T('iAmA')]], s.profile.g, (v) => { s.profile.g = v as any; save(); })] : []),
      seg(T('language'), [['es', 'Español'], ['en', 'English']], getLang(), (v) => { s.lang = v as any; setLang(s.lang); save(); rerender(); }),
      onOff(T('sound'), s.sound, (v) => { s.sound = v; audio.soundOn = v; save(); }),
      onOff(T('music'), s.music, (v) => { s.music = v; audio.unlock(); audio.setMusic(v); save(); }),
      ...(voiceAvailable() ? [onOff(T('voice'), s.voice, (v) => { s.voice = v; save(); if (v) speak(T('voiceHello'), true); })] : []),
      ...(canVibrate() ? [onOff(T('vibration'), s.vibrate !== false, (v) => { s.vibrate = v; save(); if (v) buzz('pick', true); })] : []),
    ]],
    [T('tabGame'), () => [
      seg(T('batterySaver'), [['auto', T('batteryAuto')], ['on', T('batteryYes')], ['off', T('batteryNo')]], s.battery ?? 'auto', (v) => { s.battery = v as BatteryMode; save(); applyBattery(); }),
      h('p', { class: 'setting-help' }, `🔋 ${T('batteryNote')}${(s.battery ?? 'auto') === 'auto' && batteryActive() ? ` ${T('batteryNowOn')}` : ''}`),
      h('div', { class: 'setting' }, h('span', {}, ''), h('button', { class: 'btn small danger', onclick: async () => {
        close();
        // erasing everything is for grown-ups (parental gate), then one more "are you sure?"
        if (!(await adultGate())) return;
        if (await confirmBox(T('confirmReset'), T('resetProgress'), T('back'))) { resetProgress(); rerender(); }
      } }, T('resetProgress'))),
      h('div', { class: 'setting' }, h('span', {}, T('freshSetting')), h('button', { class: 'btn small', onclick: async () => {
        close();
        if (await confirmBox(`${T('freshWhatsNew')} ${T('freshKeeps')}`, T('freshGo'), T('back'), 'primary')) { freshStart(); titleScreen(); }
      } }, `✨ ${T('freshGo')}`)),
    ]],
    [w('tab'), () => {
      // changing the breaks or the daily limit is for grown-ups (parental gate)
      const gated = (label: string, opts: number[], val: number, set: (v: number) => void) => {
        const row = h('div', { class: 'seg' });
        for (const v of opts) row.append(h('button', { class: `btn small ${v === val ? 'primary' : ''}`, onclick: async () => {
          if (v === val) return;
          close();
          if (await adultGate()) { set(v); save(); }
          settingsModal(tab);
        } }, v ? `${v} min` : w('off')));
        return h('div', { class: 'setting' }, h('span', {}, `🔒 ${label}`), row);
      };
      // who plays this profile: making it an adult one is for grown-ups too (it turns the breaks off)
      const ageRow = h('div', { class: 'setting' }, h('span', {}, T('profileAge')), h('div', { class: 'seg' },
        ...(['kid', 'adult'] as const).map((g) => h('button', { class: `btn small ${(s.profile.age ?? 'kid') === g ? 'primary' : ''}`, onclick: async () => {
          if ((s.profile.age ?? 'kid') === g) return;
          close();
          if (g === 'kid' || await adultGate()) { s.profile.age = g; save(); applyLook(); }
          settingsModal(tab);
        } }, g === 'kid' ? `🧒 ${T('ageKidShort')}` : `🧑 ${T('ageAdultShort')}`))));
      if (isAdult()) return [ageRow, h('p', { class: 'setting-help' }, `☕ ${w('adultNoBreaks')}`)];
      return [
        ageRow,
        gated(w('breakEvery'), BREAK_CHOICES, s.wellbeing.breakMin, (v) => { s.wellbeing.breakMin = v; }),
        h('p', { class: 'setting-help' }, `☕ ${w('breakHelp')}`),
        gated(w('daily'), DAILY_CHOICES, s.wellbeing.dailyMin, (v) => { s.wellbeing.dailyMin = v; }),
        h('p', { class: 'setting-help' }, `🌙 ${w('dailyHelp')} ${w('today', { t: fmtTime(playToday(s.play, Date.now())) })}`),
      ];
    }],
    [T('tabA11y'), () => [
      onOff(T('a11yColor'), s.a11y.colorblind, (v) => { s.a11y.colorblind = v; save(); applyLook(); }),
      onOff(T('a11yBig'), s.a11y.big, (v) => { s.a11y.big = v; save(); applyLook(); }),
      onOff(T('a11yCalm'), s.a11y.calm, (v) => { s.a11y.calm = v; save(); applyLook(); }),
    ]],
  ];
  const box = h('div', { class: 'panel settings' },
    h('h3', {}, `⚙️ ${T('settings')}`),
    h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); settingsModal(i); } }, label))),
    ...pages[tab][1]());
  close = modal(box);
}

function rerender() {
  const scr = document.getElementById('app')!.querySelector('.screen.home');
  if (scr) titleScreen(); else if (!inGame()) worldsScreen();
}

let familyPlayer = '';

export async function familiesModal(tab = 0, player = familyPlayer) {
  let close = () => {};
  const es = getLang() === 'es';
  familyPlayer = player;
  // the panel needs the level texts (concepts and experiments)
  const levels = tab === 0 ? (await loadLevels()).LEVELS : [];
  const pages: [string, () => HTMLElement[]][] = [
    [L(LEARNED_TAB), () => [learnedPanel(levels, player, (id) => { close(); void familiesModal(0, id); })]],
    [es ? 'El juego' : 'The game', () => [
      h('p', {}, es
        ? 'El Taller de Chispa es un juego de inventos: cada nivel es un problema que se resuelve armando un invento con piezas de la vida diaria. Se disfruta más desde los 7 años (los más chicos, con ayuda de un grande) y los últimos mundos son un desafío también para adultos. Cada perfil puede ser de un chico o de un grande, y el juego se adapta.'
        : 'Spark\u2019s Workshop is an inventing game: each level is a problem solved by building a invention from everyday parts. It\u2019s most fun from age 7 (younger kids with a grown-up\u2019s help), and the last worlds challenge adults too. Each profile can be a kid\u2019s or a grown-up\u2019s, and the game adapts.'),
      h('ul', { class: 'compact' }, ...WORLDS.map((w) => h('li', {}, h('strong', {}, `${w.emoji} ${L(w.name)}: `), L(w.topic)))),
    ]],
    [es ? 'Aprender' : 'Learning', () => [
      h('p', {}, es
        ? 'Antes de cada nivel, una ficha muestra la idea clave y una pregunta para predecir. Cada nivel ganado desbloquea un experimento en el Cuaderno de inventos, con la explicación y algo para probar en casa.'
        : 'Before each level, a card shows the key idea and a prediction question. Every level won unlocks an experiment in the Inventions notebook, with the explanation and something to try at home.'),
      h('ul', { class: 'compact' },
        h('li', {}, es ? 'Antes de apretar “¡Arrancar!”, pregunten: ¿qué creés que va a pasar?' : 'Before pressing “Go!”, ask: what do you think will happen?'),
        h('li', {}, es ? 'Si no sale, no es un error: es un experimento. ¿Qué cambiamos?' : 'If it fails, it\u2019s not a mistake, it\u2019s an experiment. What should we change?'),
        h('li', {}, es ? 'Marquen en el Cuaderno los experimentos que prueben en casa: ¡suman puntos!' : 'Mark the experiments you try at home in the notebook: they earn points!')),
    ]],
    [es ? 'Privacidad' : 'Privacy', () => [
      h('p', {}, es
        ? 'Sin publicidad, sin compras dentro del juego, sin cuentas y sin recolección de datos. El nombre y todo el progreso se guardan solo en este dispositivo.'
        : 'No ads, no in-app purchases, no accounts and no data collection. The name and all progress are stored only on this device.'),
      h('p', {}, es ? 'Tampoco hay rachas diarias, cuentas regresivas ni rankings: se juega al ritmo de cada chico. El tiempo de juego y el panel “Lo que aprendió” se calculan solo en este dispositivo; las pausas sugeridas y el límite diario opcional se ajustan en Ajustes › Pausas.' : 'There are no daily streaks, countdowns or leaderboards either: kids play at their own pace. Play time and the “What they learned” panel are worked out on this device only; suggested breaks and the optional daily limit are in Settings › Breaks.'),
      // opt-in, this device only: a friendly line about how a sibling solved the same level (src/siblings.ts)
      h('div', { class: 'setting sib-setting' }, h('span', {}, `👫 ${T('sibSetting')}`),
        h('div', { class: 'seg' }, ...([[true, T('on')], [false, T('off')]] as const).map(([v, txt]) =>
          h('button', { class: `btn small ${deviceSettings().siblings === v ? 'primary' : ''}`, 'aria-pressed': String(deviceSettings().siblings === v), onclick: () => { setDeviceSetting('siblings', v); close(); void familiesModal(tab, player); } }, txt)))),
      h('p', { class: 'setting-help' }, T('sibSettingHelp')),
      // leaves the app: behind the parental gate (a pass from a moment ago counts)
      h('p', {}, h('a', { href: './privacidad.html', target: '_blank', rel: 'noopener', onclick: (e: Event) => { e.preventDefault(); openExternal('./privacidad.html'); } }, es ? 'Leer la política de privacidad completa' : 'Read the full privacy policy')),
    ]],
  ];
  const box = h('div', { class: `panel families ${tab === 0 ? 'fam-wide' : ''}` },
    h('div', { class: 'fam-top' },
      h('h3', {}, `👪 ${T('families')}`),
      h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); void familiesModal(i, player); } }, label)))),
    ...pages[tab][1]());
  close = modal(box);
}

