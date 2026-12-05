import type { LStr } from './core/types';
import { LEVEL_META as LEVELS, metaOfWorld as levelsOfWorld } from './levels/meta';
import { WORLDS } from './levels/worlds';
import { save, store } from './storage';

/**
 * Gamification layer, designed for kids (from about 7) and still fun for grown-ups:
 *  - competence: visible progress bars and tiers (bronze → gold)
 *  - collection: an album of experiments and badges to complete
 *  - surprise: a few secret badges discovered by playing around
 *  - self-expression: every badge adds stars to spend in the shop (see shop.ts)
 *  - effort is celebrated as much as skill ("I didn't give up")
 * Deliberately NOT included: daily streaks, timers, loss of progress,
 * leaderboards against other kids or anything paid.
 */

export type Tier = 'bronze' | 'silver' | 'gold' | 'special';

export interface Achievement {
  id: string;
  icon: string;
  tier: Tier;
  name: LStr;
  desc: LStr;
  secret?: boolean;
  progress: () => { cur: number; goal: number };
}

const S = () => store();
const doneLevels = () => LEVELS.filter((l) => (S().stars[l.id] ?? 0) > 0);
const totalStars = () => LEVELS.reduce((a, l) => a + (S().stars[l.id] ?? 0), 0);
const stat = (k: string) => S().stats[k] ?? 0;
const count = (r: Record<string, unknown>) => Object.values(r).filter(Boolean).length;
const p = (cur: number, goal: number) => ({ cur: Math.min(cur, goal), goal });

const STAR_TIERS: [number, Tier, LStr][] = [
  [10, 'bronze', { es: 'Primeras estrellas', en: 'First stars', pt: 'Primeiras estrelas' }],
  [30, 'silver', { es: 'Cielo estrellado', en: 'Starry sky', pt: 'Céu estrelado' }],
  [60, 'gold', { es: 'Constelación', en: 'Constellation', pt: 'Constelação' }],
  [90, 'special', { es: 'Galaxia completa', en: 'Whole galaxy', pt: 'Galáxia completa' }],
  [120, 'gold', { es: 'Supernova', en: 'Supernova', pt: 'Supernova' }],
  [150, 'special', { es: 'Universo entero', en: 'The whole universe', pt: 'Universo inteiro' }],
  [240, 'special', { es: 'Todas las estrellas', en: 'Every single star', pt: 'Todas as estrelas' }],
];

/** the level editor is paused for now: its badges are hidden until it comes back */
export const EDITOR_ENABLED = false;
const EDITOR_BADGES = ['creator', 'sharer', 'guest'];

export const ACHIEVEMENTS: Achievement[] = ([] as Achievement[]).concat([
  ...STAR_TIERS.map(([n, tier, name]) => ({
    id: `stars${n}`, icon: '⭐', tier, name,
    desc: { es: `Juntá ${n} estrellas.`, en: `Collect ${n} stars.`, pt: `Junte ${n} estrelas.` },
    progress: () => p(totalStars(), n),
  })),
  ...WORLDS.map((w) => ({
    id: `world${w.n}`, icon: w.emoji, tier: (w.challenge ? 'special' : w.n <= 2 ? 'bronze' : w.n <= 4 ? 'silver' : 'gold') as Tier,
    name: { es: `${w.name.es}: ¡completo!`, en: `${w.name.en}: complete!`, pt: `${w.name.pt ?? w.name.es}: completo!` },
    desc: { es: `Ganá todos los niveles de ${w.name.es}.`, en: `Win every level in ${w.name.en}.`, pt: `Vença todas as fases de “${w.name.pt ?? w.name.es}”.` },
    progress: () => p(levelsOfWorld(w.n).filter((l) => (S().stars[l.id] ?? 0) > 0).length, levelsOfWorld(w.n).length),
  })),
  { id: 'perfect5', icon: '🌟', tier: 'silver', name: { es: 'Perfeccionista', en: 'Perfectionist', pt: 'Perfeccionista' }, desc: { es: 'Conseguí las 3 estrellas en 5 niveles.', en: 'Get all 3 stars on 5 levels.', pt: 'Consiga as 3 estrelas em 5 fases.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 5) },
  { id: 'perfect20', icon: '💫', tier: 'gold', name: { es: 'Cazador de chispas', en: 'Spark hunter', pt: 'Caçador de faíscas' }, desc: { es: 'Conseguí las 3 estrellas en 20 niveles.', en: 'Get all 3 stars on 20 levels.', pt: 'Consiga as 3 estrelas em 20 fases.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 20) },
  { id: 'elegant1', icon: '🏅', tier: 'bronze', name: { es: 'Menos es más', en: 'Less is more', pt: 'Menos é mais' }, desc: { es: 'Resolvé un nivel con una solución elegante.', en: 'Solve a level with an elegant solution.', pt: 'Resolva uma fase com uma solução elegante.' }, progress: () => p(count(S().elegant), 1) },
  { id: 'elegant10', icon: '🎖️', tier: 'gold', name: { es: 'Ingeniería fina', en: 'Fine engineering', pt: 'Engenharia fina' }, desc: { es: 'Conseguí 10 soluciones elegantes.', en: 'Get 10 elegant solutions.', pt: 'Consiga 10 soluções elegantes.' }, progress: () => p(count(S().elegant), 10) },
  // creative solutions: solved differently from the reference ("¡Otra forma!")
  { id: 'otra1', icon: '💡', tier: 'bronze', name: { es: '¡Otra forma!', en: 'Another way!', pt: 'Outro jeito!' }, desc: { es: 'Resolvé un nivel a tu manera, distinto de la solución de Chispa.', en: 'Solve a level your own way, different from Spark’s solution.', pt: 'Resolva uma fase do seu jeito, diferente da solução da Faísca.' }, progress: () => p(count(S().otherWay ?? {}), 1) },
  { id: 'otra5', icon: '🧩', tier: 'silver', name: { es: 'Mente creativa', en: 'Creative mind', pt: 'Mente criativa' }, desc: { es: 'Encontrá otra forma en 5 niveles.', en: 'Find another way on 5 levels.', pt: 'Encontre outro jeito em 5 fases.' }, progress: () => p(count(S().otherWay ?? {}), 5) },
  { id: 'otra15', icon: '🌈', tier: 'gold', name: { es: 'Inventor original', en: 'Original inventor', pt: 'Inventor original' }, desc: { es: 'Encontrá otra forma en 15 niveles.', en: 'Find another way on 15 levels.', pt: 'Encontre outro jeito em 15 fases.' }, progress: () => p(count(S().otherWay ?? {}), 15) },
  // "Desafíos extra" on levels already solved (see core/challenge.ts)
  { id: 'chal5', icon: '🎯', tier: 'bronze', name: { es: 'Desafiante', en: 'Up for a challenge', pt: 'Desafiante' }, desc: { es: 'Superá 5 desafíos extra.', en: 'Beat 5 extra challenges.', pt: 'Supere 5 desafios extras.' }, progress: () => p(count(S().challenges ?? {}), 5) },
  { id: 'chal25', icon: '🏹', tier: 'silver', name: { es: 'Cazadesafíos', en: 'Challenge hunter', pt: 'Caça-desafios' }, desc: { es: 'Superá 25 desafíos extra.', en: 'Beat 25 extra challenges.', pt: 'Supere 25 desafios extras.' }, progress: () => p(count(S().challenges ?? {}), 25) },
  { id: 'chal60', icon: '🥇', tier: 'gold', name: { es: 'Maestro de los desafíos', en: 'Challenge master', pt: 'Mestre dos desafios' }, desc: { es: 'Superá 60 desafíos extra.', en: 'Beat 60 extra challenges.', pt: 'Supere 60 desafios extras.' }, progress: () => p(count(S().challenges ?? {}), 60) },
  // "Modo ingeniero": the same level with more of the machine to build (challenge id "build")
  { id: 'eng5', icon: '🛠️', tier: 'silver', name: { es: 'Ingeniería', en: 'Engineering', pt: 'Engenharia' }, desc: { es: 'Resolvé 5 niveles en modo ingeniero.', en: 'Solve 5 levels in engineer mode.', pt: 'Resolva 5 fases no modo engenheiro.' }, progress: () => p(Object.keys(S().challenges ?? {}).filter((k) => k.endsWith('/build')).length, 5) },
  { id: 'eng25', icon: '🏗️', tier: 'gold', name: { es: 'Gran ingeniería', en: 'Master engineering', pt: 'Grande engenharia' }, desc: { es: 'Resolvé 25 niveles en modo ingeniero.', en: 'Solve 25 levels in engineer mode.', pt: 'Resolva 25 fases no modo engenheiro.' }, progress: () => p(Object.keys(S().challenges ?? {}).filter((k) => k.endsWith('/build')).length, 25) },
  { id: 'firsttry3', icon: '🎯', tier: 'bronze', name: { es: '¡De una!', en: 'Nailed it!', pt: 'De primeira!' }, desc: { es: 'Ganá 3 niveles al primer intento.', en: 'Win 3 levels on the first try.', pt: 'Vença 3 fases na primeira tentativa.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 3) },
  { id: 'firsttry12', icon: '🧠', tier: 'gold', name: { es: 'Mente brillante', en: 'Bright mind', pt: 'Mente brilhante' }, desc: { es: 'Ganá 12 niveles al primer intento.', en: 'Win 12 levels on the first try.', pt: 'Vença 12 fases na primeira tentativa.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 12) },
  { id: 'persist', icon: '💪', tier: 'silver', name: { es: '¡No me rindo!', en: 'Never give up!', pt: 'Eu não desisto!' }, desc: { es: 'Ganá un nivel después de 5 intentos o más.', en: 'Win a level after 5 or more tries.', pt: 'Vença uma fase depois de 5 tentativas ou mais.' }, progress: () => p(doneLevels().filter((l) => (S().tries[l.id] ?? 0) >= 5).length, 1) },
  { id: 'home1', icon: '🏠', tier: 'bronze', name: { es: 'Científico en casa', en: 'Home scientist', pt: 'Cientista em casa' }, desc: { es: 'Probá en casa un experimento del cuaderno.', en: 'Try one notebook experiment at home.', pt: 'Teste em casa um experimento do caderno.' }, progress: () => p(count(S().tried), 1) },
  { id: 'home5', icon: '🔬', tier: 'silver', name: { es: 'Laboratorio familiar', en: 'Family lab', pt: 'Laboratório da família' }, desc: { es: 'Probá 5 experimentos en casa.', en: 'Try 5 experiments at home.', pt: 'Teste 5 experimentos em casa.' }, progress: () => p(count(S().tried), 5) },
  { id: 'home15', icon: '🧪', tier: 'gold', name: { es: 'Gran científico', en: 'Great scientist', pt: 'Grande cientista' }, desc: { es: 'Probá 15 experimentos en casa.', en: 'Try 15 experiments at home.', pt: 'Teste 15 experimentos em casa.' }, progress: () => p(count(S().tried), 15) },
  { id: 'creator', icon: '✏️', tier: 'bronze', name: { es: 'Diseñador de niveles', en: 'Level designer', pt: 'Designer de fases' }, desc: { es: 'Creá y guardá tu propio nivel.', en: 'Create and save your own level.', pt: 'Crie e salve sua própria fase.' }, progress: () => p(stat('created'), 1) },
  { id: 'sharer', icon: '🔗', tier: 'bronze', name: { es: 'Compartir es inventar', en: 'Sharing is inventing', pt: 'Compartilhar é inventar' }, desc: { es: 'Compartí el código de un nivel tuyo.', en: 'Share the code of one of your levels.', pt: 'Compartilhe o código de uma fase sua.' }, progress: () => p(stat('shared'), 1) },
  { id: 'guest', icon: '🎁', tier: 'bronze', name: { es: 'Nivel de regalo', en: 'Gift level', pt: 'Fase de presente' }, desc: { es: 'Jugá un nivel que te compartieron.', en: 'Play a level someone shared with you.', pt: 'Jogue uma fase que alguém compartilhou com você.' }, progress: () => p(stat('imported'), 1) },
  { id: 'slowmo', icon: '🐢', tier: 'bronze', name: { es: 'Ojo de científico', en: 'Scientist’s eye', pt: 'Olho de cientista' }, desc: { es: 'Mirá un invento en cámara lenta.', en: 'Watch an invention in slow motion.', pt: 'Veja uma invenção em câmera lenta.' }, progress: () => p(stat('slowmo'), 1) },
  { id: 'fastfwd', icon: '🚀', tier: 'bronze', name: { es: '¡A toda máquina!', en: 'Full speed!', pt: 'A todo vapor!' }, desc: { es: 'Mirá un invento a velocidad ×2.', en: 'Watch an invention at ×2 speed.', pt: 'Veja uma invenção na velocidade ×2.' }, progress: () => p(stat('fastfwd'), 1) },
  { id: 'trails', icon: '〰️', tier: 'bronze', name: { es: 'Rastreador', en: 'Tracker', pt: 'Rastreador' }, desc: { es: 'Activá el rastro para ver una trayectoria.', en: 'Turn on trails to see a trajectory.', pt: 'Ative o rastro para ver uma trajetória.' }, progress: () => p(stat('trails'), 1) },
  // secret badges: found by experimenting
  { id: 'astronaut', icon: '🧑‍🚀', tier: 'special', secret: true, name: { es: 'Astronauta', en: 'Astronaut', pt: 'Astronauta' }, desc: { es: 'Probaste un invento con la gravedad de la Luna o del espacio.', en: 'You ran an invention with Moon or space gravity.', pt: 'Você testou uma invenção com a gravidade da Lua ou do espaço.' }, progress: () => p(stat('lowgrav'), 1) },
  { id: 'vacuum', icon: '🫙', tier: 'special', secret: true, name: { es: 'Sin aire', en: 'No air', pt: 'Sem ar' }, desc: { es: 'Hiciste funcionar un invento en el vacío.', en: 'You ran an invention in a vacuum.', pt: 'Você fez uma invenção funcionar no vácuo.' }, progress: () => p(stat('vacuum'), 1) },
  { id: 'party', icon: '🎈', tier: 'special', secret: true, name: { es: 'Fiesta de globos', en: 'Balloon party', pt: 'Festa dos balões' }, desc: { es: 'Reventaste 3 globos en una sola corrida.', en: 'You popped 3 balloons in a single run.', pt: 'Você estourou 3 balões numa única rodada.' }, progress: () => p(stat('popsRun'), 3) },
  { id: 'boing', icon: '🦘', tier: 'special', secret: true, name: { es: 'Superrebote', en: 'Super bounce', pt: 'Superquique' }, desc: { es: '5 rebotes en trampolín en una sola corrida.', en: 'You got 5 trampoline bounces in a single run.', pt: '5 quiques na cama elástica numa única rodada.' }, progress: () => p(stat('boingsRun'), 5) },
  { id: 'flash5', icon: '⚡', tier: 'silver', name: { es: 'Rápido como el rayo', en: 'Quick as lightning', pt: 'Rápido como um raio' }, desc: { es: 'Ganá 5 niveles relámpago.', en: 'Win 5 lightning levels.', pt: 'Vença 5 fases relâmpago.' }, progress: () => p(stat('flashWins'), 5) },
  { id: 'finale1', icon: '🏆', tier: 'gold', name: { es: 'Gran inventor', en: 'Great inventor', pt: 'Grande inventor' }, desc: { es: 'Completá tu primer gran final.', en: 'Complete your first grand finale.', pt: 'Complete seu primeiro grande final.' }, progress: () => p(stat('finaleWins'), 1) },
  { id: 'finale10', icon: '👑', tier: 'special', name: { es: 'Maestro del taller', en: 'Workshop master', pt: 'Mestre da oficina' }, desc: { es: 'Completá los 10 grandes finales.', en: 'Complete all 10 grand finales.', pt: 'Complete os 10 grandes finais.' }, progress: () => p(stat('finaleWins'), 10) },
  { id: 'chain12', icon: '⛓️', tier: 'special', name: { es: 'Reacción en cadena', en: 'Chain reaction', pt: 'Reação em cadeia' }, desc: { es: 'Armá un invento que ponga en marcha 12 piezas en una sola corrida.', en: 'Build an invention that sets 12 parts in motion in a single run.', pt: 'Monte uma invenção que ponha 12 peças em movimento numa única rodada.' }, progress: () => p(stat('chainRun'), 12) },
  { id: 'domino20', icon: '🀱', tier: 'special', secret: true, name: { es: 'Efecto dominó', en: 'Domino effect', pt: 'Efeito dominó' }, desc: { es: 'Tiraste 20 dominós en una sola corrida.', en: 'You toppled 20 dominoes in a single run.', pt: 'Você derrubou 20 dominós numa única rodada.' }, progress: () => p(stat('dominoRun'), 20) },
]).filter((a) => EDITOR_ENABLED || !EDITOR_BADGES.includes(a.id));

// ------------------------------------------------------------------ ranks & XP
export const RANKS: { xp: number; icon: string; name: LStr }[] = [
  { xp: 0, icon: '🔩', name: { es: 'Aprendiz', en: 'Apprentice', pt: 'Aprendiz' } },
  { xp: 120, icon: '🔧', name: { es: 'Ayudante de taller', en: 'Workshop helper', pt: 'Ajudante da oficina' } },
  { xp: 300, icon: '⚙️', name: { es: 'Mente inventora', en: 'Inventive mind', pt: 'Mente inventora' } },
  { xp: 550, icon: '🚀', name: { es: 'Ingenio en marcha', en: 'Genius in motion', pt: 'Ideias a mil' } },
  { xp: 850, icon: '🏆', name: { es: 'Genio del taller', en: 'Workshop genius', pt: 'Gênio da oficina' } },
  { xp: 1200, icon: '🕰️', name: { es: 'Guardián del Gran Reloj', en: 'Keeper of the Great Clock', pt: 'Guardião do Grande Relógio' } },
  { xp: 1700, icon: '👑', name: { es: 'Leyenda de Chispa', en: 'Spark legend', pt: 'Lenda da Faísca' } },
];

export function xp() {
  const tierXp: Record<Tier, number> = { bronze: 20, silver: 40, gold: 70, special: 50 };
  const ach = ACHIEVEMENTS.filter((a) => S().achievements[a.id]).reduce((acc, a) => acc + tierXp[a.tier], 0);
  return totalStars() * 10 + count(S().elegant) * 15 + count(S().otherWay ?? {}) * 15 + count(S().challenges ?? {}) * 15 + count(S().tried) * 20 + ach;
}

export function rank(x = xp()) {
  let i = 0;
  while (i + 1 < RANKS.length && x >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1];
  return { i, ...RANKS[i], next, frac: next ? (x - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1 };
}

// ------------------------------------------------------------------ tracking
const listeners: ((a: Achievement[]) => void)[] = [];
export const onUnlock = (f: (a: Achievement[]) => void) => { listeners.push(f); };

/** Records a counter. mode 'max' keeps the best single run, 'add' accumulates. */
export function track(key: string, value = 1, mode: 'max' | 'add' = 'add') {
  const s = S().stats;
  s[key] = mode === 'max' ? Math.max(s[key] ?? 0, value) : (s[key] ?? 0) + value;
  save();
  return checkAchievements();
}

/** Unlocks whatever is now complete; returns the newly unlocked ones. */
export function checkAchievements(silent = false): Achievement[] {
  const fresh: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (S().achievements[a.id]) continue;
    const { cur, goal } = a.progress();
    if (cur >= goal) { S().achievements[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) { save(); if (!silent) listeners.forEach((f) => f(fresh)); }
  return fresh;
}

/** Notebook items the player hasn't opened yet (drives the red dot on the title screen). */
export function unseenCount() {
  const x = LEVELS.filter((l) => (S().stars[l.id] ?? 0) > 0 && !S().seen[`x:${l.id}`]).length;
  const a = ACHIEVEMENTS.filter((ac) => S().achievements[ac.id] && !S().seen[`a:${ac.id}`]).length;
  return x + a;
}
