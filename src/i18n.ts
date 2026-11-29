import type { Lang, LStr } from './core/types';

let lang: Lang = 'es';
export const setLang = (l: Lang) => { lang = l; document.documentElement.lang = l; };
export const getLang = () => lang;
export const L = (s: LStr | undefined) => (s ? s[lang] ?? s.es : '');

const S = {
  appName: { es: 'El Taller de Chispa', en: 'Spark’s Workshop' },
  tagline: { es: 'Máquinas locas, física de verdad', en: 'Wacky machines, real physics' },
  play: { es: 'Jugar', en: 'Play' },
  sandbox: { es: 'Taller libre', en: 'Free workshop' },
  editor: { es: 'Crear niveles', en: 'Make levels' },
  settings: { es: 'Ajustes', en: 'Settings' },
  families: { es: 'Para familias', en: 'For families' },
  back: { es: 'Volver', en: 'Back' },
  world: { es: 'Mundo', en: 'World' },
  level: { es: 'Nivel', en: 'Level' },
  locked: { es: 'Completá el mundo anterior para abrir este', en: 'Finish the previous world to open this one' },
  start: { es: '¡Arrancar!', en: 'Go!' },
  stop: { es: 'Parar', en: 'Stop' },
  reset: { es: 'Reiniciar', en: 'Reset' },
  clearAll: { es: 'Sacar mis piezas', en: 'Remove my parts' },
  hint: { es: 'Pista', en: 'Hint' },
  goal: { es: 'Objetivo', en: 'Goal' },
  slowmo: { es: 'Cámara lenta', en: 'Slow motion' },
  trails: { es: 'Rastro', en: 'Trails' },
  arrows: { es: 'Velocidad', en: 'Speed arrows' },
  gravity: { es: 'Gravedad', en: 'Gravity' },
  gravEarth: { es: 'Tierra', en: 'Earth' },
  gravMoon: { es: 'Luna', en: 'Moon' },
  gravJupiter: { es: 'Júpiter', en: 'Jupiter' },
  gravZero: { es: 'Espacio', en: 'Space' },
  parts: { es: 'Piezas', en: 'Parts' },
  rotateL: { es: 'Girar a la izquierda', en: 'Rotate left' },
  rotateR: { es: 'Girar a la derecha', en: 'Rotate right' },
  flip: { es: 'Dar vuelta', en: 'Flip' },
  shorter: { es: 'Más corta', en: 'Shorter' },
  longer: { es: 'Más larga', en: 'Longer' },
  remove: { es: 'Sacar', en: 'Remove' },
  power: { es: 'Encendido / apagado', en: 'On / off' },
  lockPart: { es: 'Fijar pieza (parte del nivel)', en: 'Lock part (part of the level)' },
  cantPlace: { es: 'Ahí no entra: se choca con otra pieza', en: 'It doesn’t fit there: it overlaps another part' },
  fixedPart: { es: 'Esta pieza es parte del nivel y no se puede mover', en: 'This part belongs to the level and can’t be moved' },
  winTitle: { es: '¡Lo lograste!', en: 'You did it!' },
  whatHappened: { es: '¿Qué pasó acá?', en: 'What happened here?' },
  tryAtHome: { es: 'Probalo en casa', en: 'Try it at home' },
  next: { es: 'Siguiente', en: 'Next' },
  again: { es: 'Otra vez', en: 'Again' },
  levels: { es: 'Niveles', en: 'Levels' },
  watchAgain: { es: 'Ver de nuevo', en: 'Watch again' },
  sparksGot: { es: 'chispas', en: 'sparks' },
  notYet: { es: 'Todavía no… ¡ajustá la máquina y probá otra vez!', en: 'Not yet… tweak your machine and try again!' },
  language: { es: 'Idioma', en: 'Language' },
  sound: { es: 'Sonidos', en: 'Sounds' },
  music: { es: 'Música', en: 'Music' },
  resetProgress: { es: 'Borrar progreso', en: 'Reset progress' },
  confirmReset: { es: '¿Seguro? Se borran las estrellas de todos los niveles.', en: 'Are you sure? This erases the stars of every level.' },
  on: { es: 'Sí', en: 'On' },
  off: { es: 'No', en: 'Off' },
  // goals
  gBasket: { es: 'Meté {x} en la canasta', en: 'Get {x} into the basket' },
  gBasketAny: { es: 'Meté algo en la canasta', en: 'Get something into the basket' },
  gPop: { es: 'Reventá todos los globos', en: 'Pop every balloon' },
  gLamp: { es: 'Encendé la lámpara', en: 'Turn on the lamp' },
  gDomino: { es: 'Tirá todos los dominós', en: 'Knock down every domino' },
  gFree: { es: 'Inventá lo que quieras', en: 'Build anything you like' },
  // editor
  myLevels: { es: 'Mis niveles', en: 'My levels' },
  newLevel: { es: 'Nivel nuevo', en: 'New level' },
  importCode: { es: 'Pegar código', en: 'Paste code' },
  importPrompt: { es: 'Pegá el código del nivel que te compartieron:', en: 'Paste the level code you were given:' },
  badCode: { es: 'Ese código no parece un nivel válido.', en: 'That code doesn’t look like a valid level.' },
  edit: { es: 'Editar', en: 'Edit' },
  delete: { es: 'Borrar', en: 'Delete' },
  share: { es: 'Compartir', en: 'Share' },
  copied: { es: '¡Código copiado! Mandáselo a quien quieras.', en: 'Code copied! Send it to anyone.' },
  copyFallback: { es: 'Copiá este código:', en: 'Copy this code:' },
  confirmDelete: { es: '¿Borrar este nivel?', en: 'Delete this level?' },
  levelName: { es: 'Nombre del nivel', en: 'Level name' },
  untitled: { es: 'Mi máquina', en: 'My machine' },
  save: { es: 'Guardar', en: 'Save' },
  saved: { es: 'Guardado', en: 'Saved' },
  test: { es: 'Probar', en: 'Test' },
  goals: { es: 'Objetivos', en: 'Goals' },
  inventory: { es: 'Piezas para el jugador', en: 'Parts for the player' },
  editorHelp: {
    es: 'Armá el nivel con piezas fijas (🔒). Después elegí qué piezas le das al jugador y qué tiene que lograr.',
    en: 'Build the level with locked parts (🔒). Then choose which parts the player gets and what they must achieve.',
  },
  noLevels: { es: 'Todavía no creaste ningún nivel. ¡Inventá el primero!', en: 'You haven’t made any levels yet. Invent the first one!' },
  playerView: { es: 'Así lo ve el jugador', en: 'Player view' },
  needGoal: { es: 'Elegí al menos un objetivo para poder probar el nivel.', en: 'Pick at least one goal to test the level.' },
  testPassed: { es: '¡Tu nivel se puede resolver!', en: 'Your level can be solved!' },
  any: { es: 'cualquier cosa', en: 'anything' },
  tapToPlace: { es: 'Arrastrá piezas al tablero', en: 'Drag parts onto the board' },
  install: { es: 'Instalar app', en: 'Install app' },
  of: { es: 'de', en: 'of' },
} satisfies Record<string, LStr>;

export type Key = keyof typeof S;
export const T = (k: Key, vars?: Record<string, string>) => {
  let s = S[k][lang];
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
  return s;
};

/** Article + noun for goal sentences ("la pelota de goma") */
export const NOUN: Record<string, LStr> = {
  ball: { es: 'la pelota', en: 'the ball' },
  steelball: { es: 'la bola de acero', en: 'the steel ball' },
  balloon: { es: 'el globo', en: 'the balloon' },
  crate: { es: 'la caja', en: 'the crate' },
  domino: { es: 'un dominó', en: 'a domino' },
};
