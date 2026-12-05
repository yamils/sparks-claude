import { audio } from '../audio';
import { uic } from './uiIcons';
import { L, LANGS, T, gendered, getLang, setLang } from '../i18n';
import { WORLDS } from '../levels/worlds';
import { BREAK_CHOICES, DAILY_CHOICES, TEXT_SIZES, deviceSettings, freshStart, isAdult, resetProgress, save, setDeviceSetting, store, type BatteryMode } from '../storage';
import { loadLevels } from '../levels/load';
import { playToday } from '../wellbeing';
import { fmtTime } from '../familyReport';
import { LEARNED_TAB, learnedPanel } from './familyPanel';
import { applyBattery, batteryActive } from './battery';
import { speak, voiceAvailable } from '../voice';
import { buzz, canVibrate } from '../haptics';
import { applyLook } from './look';
import { openExternal } from './gate';
import { PUBLIC_URL } from '../share';
import { confirmBox, h, modal } from './dom';
import { inGame, titleScreen, tryNews, worldsScreen } from './screens';
import { newsModal } from './whatsNew';
import { tx } from './extraText';

/** The game's page on Google Play (also opens the Play app on Android). */
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.tallerdeyamil.app';


// Settings and the families section (loaded the first time one of them opens).

// ------------------------------------------------------------------ settings
const W = {
  tab: { es: 'Pausas', en: 'Breaks', pt: 'Pausas' },
  breakEvery: { es: 'Proponer una pausa cada', en: 'Suggest a break every', pt: 'Sugerir uma pausa a cada' },
  daily: { es: 'Límite diario', en: 'Daily limit', pt: 'Limite diário' },
  off: { es: 'No', en: 'Off', pt: 'Não' },
  adultNoBreaks: { es: 'En los perfiles de grandes no hay pausas sugeridas ni límite diario. Los perfiles de chicos los siguen teniendo.', en: 'Grown-up profiles get no break suggestions and no daily limit. Kid profiles still do.', pt: 'Nos perfis de adultos não há pausas sugeridas nem limite diário. Os perfis de crianças continuam tendo.' },
  breakHelp: { es: 'Chispa propone una pausa en un buen momento (al ganar o al volver a un menú), nunca en medio de una prueba. Siempre se puede seguir un ratito.', en: 'Spark suggests a break at a good moment (after a win or back at a menu), never in the middle of a run. Kids can always keep going a bit.', pt: 'A Faísca sugere uma pausa num bom momento (ao vencer ou ao voltar a um menu), nunca no meio de um teste. Sempre dá para continuar mais um pouquinho.' },
  dailyHelp: { es: 'Al llegar al límite, Chispa se despide hasta mañana. Desde esa pantalla, un adulto puede seguir hoy. No se pierde nada.', en: 'When the limit is reached, Spark says goodbye until tomorrow. From that screen, a grown-up can keep playing today. Nothing is lost.', pt: 'Ao chegar no limite, a Faísca se despede até amanhã. Nessa tela, um adulto pode liberar mais tempo hoje. Nada se perde.' },
  today: { es: 'Hoy jugó {t}.', en: 'Played {t} today.', pt: 'Hoje jogou {t}.' },
};
/** the version line at the bottom of Settings (testers quote it in their feedback) */
/** short lists per tab: a long one would shrink the whole panel on landscape phones */
const SOUND_TAB = { es: 'Sonido', en: 'Sound', pt: 'Som' };
const VERSION_LABEL = { es: 'Versión', en: 'Version', pt: 'Versão' };
const TEXT_LABEL = { es: 'Tamaño de la letra', en: 'Text size', pt: 'Tamanho da letra' };
const TEXT_NAMES = [{ es: 'Normal', en: 'Normal', pt: 'Normal' }, { es: 'Grande', en: 'Big', pt: 'Grande' }, { es: 'Muy grande', en: 'Very big', pt: 'Muito grande' }];
const TEXT_HELP = { es: 'Agranda todos los textos del juego; las pantallas se reacomodan para que todo entre.', en: 'Makes every text in the game bigger; the screens rearrange so everything fits.', pt: 'Aumenta todos os textos do jogo; as telas se reorganizam para tudo caber.' };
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
  // who plays this profile: taken at face value, like the first-time question
  const ageRow = () => h('div', { class: 'setting' }, h('span', {}, T('profileAge')), h('div', { class: 'seg' },
      ...(['kid', 'adult'] as const).map((g) => h('button', { class: `btn small ${(s.profile.age ?? 'kid') === g ? 'primary' : ''}`, onclick: async () => {
        if ((s.profile.age ?? 'kid') === g) return;
        close();
        s.profile.age = g; save(); applyLook();
        settingsModal(tab);
      } }, g === 'kid' ? `🧒 ${T('ageKidShort')}` : `🧑 ${T('ageAdultShort')}`))));
  const pages: [string, () => HTMLElement[]][] = [
    [T('tabGeneral'), () => [
      (() => {
        const inp = h('input', { class: 'nameinput small', maxlength: 18, value: s.profile.name, 'aria-label': T('yourName'), placeholder: T('namePlaceholder') }) as HTMLInputElement;
        inp.addEventListener('change', () => { s.profile.name = inp.value.trim().slice(0, 18); save(); });
        return h('div', { class: 'setting' }, h('span', {}, T('yourName')), inp);
      })(),
      ...(gendered() ? [seg(T('howCallYou'), [['o', T('iAmO')], ['a', T('iAmA')]], s.profile.g, (v) => { s.profile.g = v as any; save(); })] : []),
      seg(T('language'), LANGS, getLang(), (v) => { s.lang = v as any; setLang(s.lang); save(); rerender(); }),
      ageRow(),
      h('div', { class: 'setting' }, h('span', {}, tx('newsSetting')), h('button', { class: 'btn small', onclick: () => { close(); newsModal(tryNews); } }, `✨ ${tx('newsSee')}`)),
    ]],
    [L(SOUND_TAB), () => [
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
        // one "are you sure?" before erasing everything
        if (await confirmBox(T('confirmReset'), T('resetProgress'), T('back'))) { resetProgress(); rerender(); }
      } }, T('resetProgress'))),
      // classroom mode: one screen on a projector, groups take turns
      h('div', { class: 'setting' }, h('span', {}, `👥 ${tx('classSetting')}`), h('div', { class: 'seg class-seg' },
        ...[0, 2, 3, 4, 6].map((n) => h('button', { class: `btn small ${(s.classroom?.groups ?? 0) === n ? 'primary' : ''}`, 'aria-label': n ? tx('classGroups', { n }) : tx('classOff'), title: n ? tx('classGroups', { n }) : tx('classOff'),
          onclick: () => { s.classroom = n ? { groups: n, turn: 0 } : undefined; if (!n) delete s.classroom; save(); applyLook(); window.dispatchEvent(new Event('resize')); reopen(); } }, n ? String(n) : tx('classOff'))))),
      h('p', { class: 'setting-help' }, tx('classHelp')),
      h('div', { class: 'setting' }, h('span', {}, T('freshSetting')), h('button', { class: 'btn small', onclick: async () => {
        close();
        if (await confirmBox(`${T('freshWhatsNew')} ${T('freshKeeps')}`, T('freshGo'), T('back'), 'primary')) { freshStart(); titleScreen(); }
      } }, `✨ ${T('freshGo')}`)),
    ]],
    [w('tab'), () => {
      const choice = (label: string, opts: number[], val: number, set: (v: number) => void) => {
        const row = h('div', { class: 'seg' });
        for (const v of opts) row.append(h('button', { class: `btn small ${v === val ? 'primary' : ''}`, onclick: async () => {
          if (v === val) return;
          close();
          set(v); save();
          settingsModal(tab);
        } }, v ? `${v} min` : w('off')));
        return h('div', { class: 'setting' }, h('span', {}, label), row);
      };
      if (isAdult()) return [h('p', { class: 'setting-help' }, `☕ ${w('adultNoBreaks')}`)];
      return [
        choice(w('breakEvery'), BREAK_CHOICES, s.wellbeing.breakMin, (v) => { s.wellbeing.breakMin = v; }),
        h('p', { class: 'setting-help' }, `☕ ${w('breakHelp')}`),
        choice(w('daily'), DAILY_CHOICES, s.wellbeing.dailyMin, (v) => { s.wellbeing.dailyMin = v; }),
        h('p', { class: 'setting-help' }, `🌙 ${w('dailyHelp')} ${w('today', { t: fmtTime(playToday(s.play, Date.now())) })}`),
      ];
    }],
    [T('tabA11y'), () => [
      onOff(T('a11yColor'), s.a11y.colorblind, (v) => { s.a11y.colorblind = v; save(); applyLook(); }),
      h('div', { class: 'setting' }, h('span', {}, L(TEXT_LABEL)),
        h('div', { class: 'seg text-size', role: 'radiogroup', 'aria-label': L(TEXT_LABEL) }, ...TEXT_SIZES.map((v, i) =>
          h('button', { class: `btn small ${s.a11y.text === v ? 'primary' : ''}`, role: 'radio', 'aria-checked': String(s.a11y.text === v), 'aria-label': L(TEXT_NAMES[i]), title: L(TEXT_NAMES[i]),
            onclick: () => { s.a11y.text = v; save(); applyLook(); window.dispatchEvent(new Event('resize')); close(); settingsModal(tab); } }, h('span', { style: { fontSize: `${14 + i * 6}px`, lineHeight: '1' } }, 'A'))))),
      h('p', { class: 'setting-help' }, L(TEXT_HELP)),
      onOff(T('a11yBig'), s.a11y.big, (v) => { s.a11y.big = v; save(); applyLook(); }),
      onOff(T('a11yCalm'), s.a11y.calm, (v) => { s.a11y.calm = v; save(); applyLook(); }),
    ]],
  ];
  const box = h('div', { class: 'panel settings' },
    h('h3', { class: 'with-uic' }, uic('gear'), T('settings')),
    h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); settingsModal(i); } }, label))),
    ...pages[tab][1](),
    h('p', { class: 'app-version' }, `${L(VERSION_LABEL)} ${__APP_VERSION__}`));
  close = modal(box);
}

function rerender() {
  const scr = document.getElementById('app')!.querySelector('.screen.home');
  if (scr) titleScreen(); else if (!inGame()) worldsScreen();
}

let familyPlayer = '';

// ------------------------------------------------------------------ families
const F = {
  gameTab: { es: 'El juego', en: 'The game', pt: 'O jogo' },
  gameText: {
    es: 'El Taller de Yamil es un juego de inventos: cada nivel es un problema que se resuelve armando un invento con piezas de la vida diaria. Se disfruta más desde los 7 años (los más chicos, con ayuda de un grande) y los últimos mundos son un desafío también para adultos. Cada perfil puede ser de un chico o de un grande, y el juego se adapta.',
    en: 'Yamil\u2019s Workshop is an inventing game: each level is a problem solved by building an invention from everyday parts. It\u2019s most fun from age 7 (younger kids with a grown-up\u2019s help), and the last worlds challenge adults too. Each profile can be a kid\u2019s or a grown-up\u2019s, and the game adapts.',
    pt: 'A Oficina do Yamil é um jogo de invenções: cada fase é um problema que se resolve montando uma invenção com peças do dia a dia. É mais divertido a partir dos 7 anos (os menores, com a ajuda de um adulto), e os últimos mundos são um desafio também para adultos. Cada perfil pode ser de uma criança ou de um adulto, e o jogo se adapta.',
  },
  learnTab: { es: 'Aprender', en: 'Learning', pt: 'Aprender' },
  learnText: {
    es: 'Antes de cada nivel, una ficha muestra la idea clave y una pregunta para predecir. Cada nivel ganado desbloquea un experimento en el Cuaderno de inventos, con la explicación y algo para probar en casa.',
    en: 'Before each level, a card shows the key idea and a prediction question. Every level won unlocks an experiment in the Inventions notebook, with the explanation and something to try at home.',
    pt: 'Antes de cada fase, um cartão mostra a ideia principal e uma pergunta para prever. Cada fase vencida desbloqueia um experimento no Caderno de invenções, com a explicação e algo para testar em casa.',
  },
  tip1: { es: 'Antes de apretar “¡Arrancar!”, pregunten: ¿qué creés que va a pasar?', en: 'Before pressing “Go!”, ask: what do you think will happen?', pt: 'Antes de apertar “Começar!”, perguntem: o que você acha que vai acontecer?' },
  tip2: { es: 'Si no sale, no es un error: es un experimento. ¿Qué cambiamos?', en: 'If it fails, it\u2019s not a mistake, it\u2019s an experiment. What should we change?', pt: 'Se não der certo, não é um erro: é um experimento. O que vamos mudar?' },
  tip3: { es: 'Marquen en el Cuaderno los experimentos que prueben en casa: ¡suman puntos!', en: 'Mark the experiments you try at home in the notebook: they earn points!', pt: 'Marquem no Caderno os experimentos que testarem em casa: eles valem pontos!' },
  privacyTab: { es: 'Privacidad', en: 'Privacy', pt: 'Privacidade' },
  privacy1: {
    es: 'Gratis, sin publicidad, sin compras dentro del juego y sin cuentas obligatorias. El nombre y todo el progreso se guardan en este dispositivo. En la app de Android, un adulto puede elegir además guardarlos en su cuenta de Google Play Juegos (Copia de seguridad).',
    en: 'Free, with no ads, no in-app purchases and no required accounts. The name and all progress are stored on this device. In the Android app, a grown-up can also choose to save them to their Google Play Games account (Backup).',
    pt: 'Grátis, sem publicidade, sem compras dentro do jogo e sem contas obrigatórias. O nome e todo o progresso ficam salvos neste aparelho. No app de Android, um adulto pode escolher também salvá-los na sua conta do Google Play Games (Cópia de segurança).',
  },
  privacy2: {
    es: 'Tampoco hay rachas diarias, cuentas regresivas ni rankings: se juega al ritmo de cada chico. El tiempo de juego y el panel “Lo que aprendió” se calculan solo en este dispositivo; las pausas sugeridas y el límite diario opcional se ajustan en Ajustes › Pausas.',
    en: 'There are no daily streaks, countdowns or leaderboards either: kids play at their own pace. Play time and the “What they learned” panel are worked out on this device only; suggested breaks and the optional daily limit are in Settings › Breaks.',
    pt: 'Também não há sequências diárias, contagens regressivas nem rankings: cada criança joga no seu ritmo. O tempo de jogo e o painel “O que aprendeu” são calculados só neste aparelho; as pausas sugeridas e o limite diário opcional ficam em Configurações › Pausas.',
  },
  likeTitle: { es: '¿Les está gustando?', en: 'Enjoying it?', pt: 'Estão gostando?' },
  likeText: {
    es: 'El Taller de Yamil es gratis y sin anuncios: crece si las familias se lo cuentan entre ellas. Si les gusta, recomiéndenlo o califíquenlo en Google Play. ¡Gracias!',
    en: 'Yamil’s Workshop is free and ad-free: it grows when families tell each other. If you like it, recommend it or rate it on Google Play. Thank you!',
    pt: 'A Oficina do Yamil é grátis e sem anúncios: ela cresce quando as famílias contam umas para as outras. Se estiverem gostando, indiquem ou avaliem no Google Play. Obrigado!',
  },
  rate: { es: 'Calificar en Google Play', en: 'Rate on Google Play', pt: 'Avaliar no Google Play' },
  recommend: { es: 'Recomendar a otra familia', en: 'Tell another family', pt: 'Indicar para outra família' },
  recommendText: {
    es: 'Mis chicos están jugando a El Taller de Yamil: arman inventos y aprenden física jugando. Sin publicidad y sin datos. ¡Pruébenlo!',
    en: 'My kids are playing Yamil’s Workshop: they build inventions and learn physics by playing. No ads, no data. Give it a try!',
    pt: 'Meus filhos estão jogando A Oficina do Yamil: montam invenções e aprendem física brincando. Sem publicidade e sem dados. Experimentem!',
  },
  privacyLink: { es: 'Leer la política de privacidad completa', en: 'Read the full privacy policy', pt: 'Ler a política de privacidade completa' },
};

/**
 * "¿Les gusta?": shown once, after the first world (behind the adult question). Word of mouth
 * from a grown-up: recommend it to another family or rate it. No reward of any kind for doing it.
 */
export async function recommendSheet() {
  const { adultGate } = await import('./gate');
  if (!(await adultGate())) return;
  let close = () => {};
  const box = h('div', { class: 'panel recommend' },
    h('h3', { class: 'with-uic' }, uic('family'), L(F.likeTitle)),
    h('p', {}, L(F.likeText)),
    h('div', { class: 'row end' },
      h('button', { class: 'btn', onclick: () => { close(); void openExternal(PLAY_URL); } }, `⭐ ${L(F.rate)}`),
      h('button', { class: 'btn primary', onclick: async () => {
        close();
        const { shareOut } = await import('./shareOut');
        void shareOut({ title: T('appName'), text: L(F.recommendText), url: `${PUBLIC_URL}app.html` });
      } }, uic('letter'), L(F.recommend))));
  close = modal(box);
}

export async function familiesModal(tab = 0, player = familyPlayer) {
  let close = () => {};
  familyPlayer = player;
  // the panel needs the level texts (concepts and experiments)
  const levels = tab === 0 ? (await loadLevels()).LEVELS : [];
  const pages: [string, () => HTMLElement[]][] = [
    [L(LEARNED_TAB), () => [learnedPanel(levels, player, (id) => { close(); void familiesModal(0, id); })]],
    [L(F.gameTab), () => [
      h('p', {}, L(F.gameText)),
      h('ul', { class: 'compact fam-worlds' }, ...WORLDS.map((w) => h('li', {}, h('strong', {}, `${w.emoji} ${L(w.name)}: `), L(w.topic)))),
    ]],
    [L(F.learnTab), () => [
      h('p', {}, L(F.learnText)),
      h('ul', { class: 'compact' },
        h('li', {}, L(F.tip1)),
        h('li', {}, L(F.tip2)),
        h('li', {}, L(F.tip3))),
      // word of mouth from grown-ups: both leave the app, so both go through the parental gate
      h('div', { class: 'row fam-spread' },
        h('button', { class: 'btn small', onclick: () => void openExternal(PLAY_URL) }, `⭐ ${L(F.rate)}`),
        h('button', { class: 'btn small primary', onclick: async () => {
          const { shareOut } = await import('./shareOut');
          void shareOut({ title: T('families'), text: L(F.recommendText), url: PUBLIC_URL });
        } }, uic('letter'), L(F.recommend))),
    ]],
    [L(F.privacyTab), () => [
      h('p', {}, L(F.privacy1)),
      h('p', {}, L(F.privacy2)),
      // opt-in, this device only: a friendly line about how a sibling solved the same level (src/siblings.ts)
      h('div', { class: 'setting sib-setting' }, h('span', {}, `👫 ${T('sibSetting')}`),
        h('div', { class: 'seg' }, ...([[true, T('on')], [false, T('off')]] as const).map(([v, txt]) =>
          h('button', { class: `btn small ${deviceSettings().siblings === v ? 'primary' : ''}`, 'aria-pressed': String(deviceSettings().siblings === v), onclick: () => { setDeviceSetting('siblings', v); close(); void familiesModal(tab, player); } }, txt)))),
      h('p', { class: 'setting-help' }, T('sibSettingHelp')),
      // leaves the app: behind the parental gate (a pass from a moment ago counts)
      h('p', {}, h('a', { href: './privacidad.html', target: '_blank', rel: 'noopener', onclick: (e: Event) => { e.preventDefault(); openExternal('./privacidad.html'); } }, L(F.privacyLink))),
    ]],
  ];
  const box = h('div', { class: `panel families fam-wide ${tab === 0 ? '' : 'fam-text'}` },
    h('div', { class: 'fam-top' },
      h('h3', { class: 'with-uic' }, uic('family'), T('families')),
      h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); void familiesModal(i, player); } }, label)))),
    ...pages[tab][1](),
    h('p', { class: 'app-version' }, `${L(VERSION_LABEL)} ${__APP_VERSION__}`));
  close = modal(box);
}

