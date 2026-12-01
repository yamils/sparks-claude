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
  [10, 'bronze', { es: 'Primeras estrellas', en: 'First stars' }],
  [30, 'silver', { es: 'Cielo estrellado', en: 'Starry sky' }],
  [60, 'gold', { es: 'Constelación', en: 'Constellation' }],
  [90, 'special', { es: 'Galaxia completa', en: 'Whole galaxy' }],
  [120, 'gold', { es: 'Supernova', en: 'Supernova' }],
  [150, 'special', { es: 'Universo entero', en: 'The whole universe' }],
  [240, 'special', { es: 'Todas las estrellas', en: 'Every single star' }],
];

/** the level editor is paused for now: its badges are hidden until it comes back */
export const EDITOR_ENABLED = false;
const EDITOR_BADGES = ['creator', 'sharer', 'guest'];

export const ACHIEVEMENTS: Achievement[] = ([] as Achievement[]).concat([
  ...STAR_TIERS.map(([n, tier, name]) => ({
    id: `stars${n}`, icon: '⭐', tier, name,
    desc: { es: `Juntá ${n} estrellas.`, en: `Collect ${n} stars.` },
    progress: () => p(totalStars(), n),
  })),
  ...WORLDS.map((w) => ({
    id: `world${w.n}`, icon: w.emoji, tier: (w.challenge ? 'special' : w.n <= 2 ? 'bronze' : w.n <= 4 ? 'silver' : 'gold') as Tier,
    name: { es: `${w.name.es}: ¡completo!`, en: `${w.name.en}: complete!` },
    desc: { es: `Ganá todos los niveles de ${w.name.es}.`, en: `Win every level in ${w.name.en}.` },
    progress: () => p(levelsOfWorld(w.n).filter((l) => (S().stars[l.id] ?? 0) > 0).length, levelsOfWorld(w.n).length),
  })),
  { id: 'perfect5', icon: '🌟', tier: 'silver', name: { es: 'Perfeccionista', en: 'Perfectionist' }, desc: { es: 'Conseguí las 3 estrellas en 5 niveles.', en: 'Get all 3 stars on 5 levels.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 5) },
  { id: 'perfect20', icon: '💫', tier: 'gold', name: { es: 'Cazador de chispas', en: 'Spark hunter' }, desc: { es: 'Conseguí las 3 estrellas en 20 niveles.', en: 'Get all 3 stars on 20 levels.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 20) },
  { id: 'elegant1', icon: '🏅', tier: 'bronze', name: { es: 'Menos es más', en: 'Less is more' }, desc: { es: 'Resolvé un nivel con una solución elegante.', en: 'Solve a level with an elegant solution.' }, progress: () => p(count(S().elegant), 1) },
  { id: 'elegant10', icon: '🎖️', tier: 'gold', name: { es: 'Ingeniería fina', en: 'Fine engineering' }, desc: { es: 'Conseguí 10 soluciones elegantes.', en: 'Get 10 elegant solutions.' }, progress: () => p(count(S().elegant), 10) },
  // creative solutions: solved differently from the reference ("¡Otra forma!")
  { id: 'otra1', icon: '💡', tier: 'bronze', name: { es: '¡Otra forma!', en: 'Another way!' }, desc: { es: 'Resolvé un nivel a tu manera, distinto de la solución de Chispa.', en: 'Solve a level your own way, different from Spark’s solution.' }, progress: () => p(count(S().otherWay ?? {}), 1) },
  { id: 'otra5', icon: '🧩', tier: 'silver', name: { es: 'Mente creativa', en: 'Creative mind' }, desc: { es: 'Encontrá otra forma en 5 niveles.', en: 'Find another way on 5 levels.' }, progress: () => p(count(S().otherWay ?? {}), 5) },
  { id: 'otra15', icon: '🌈', tier: 'gold', name: { es: 'Inventor original', en: 'Original inventor' }, desc: { es: 'Encontrá otra forma en 15 niveles.', en: 'Find another way on 15 levels.' }, progress: () => p(count(S().otherWay ?? {}), 15) },
  // "Desafíos extra" on levels already solved (see core/challenge.ts)
  { id: 'chal5', icon: '🎯', tier: 'bronze', name: { es: 'Desafiante', en: 'Up for a challenge' }, desc: { es: 'Superá 5 desafíos extra.', en: 'Beat 5 extra challenges.' }, progress: () => p(count(S().challenges ?? {}), 5) },
  { id: 'chal25', icon: '🏹', tier: 'silver', name: { es: 'Cazadesafíos', en: 'Challenge hunter' }, desc: { es: 'Superá 25 desafíos extra.', en: 'Beat 25 extra challenges.' }, progress: () => p(count(S().challenges ?? {}), 25) },
  { id: 'chal60', icon: '🥇', tier: 'gold', name: { es: 'Maestro de los desafíos', en: 'Challenge master' }, desc: { es: 'Superá 60 desafíos extra.', en: 'Beat 60 extra challenges.' }, progress: () => p(count(S().challenges ?? {}), 60) },
  { id: 'firsttry3', icon: '🎯', tier: 'bronze', name: { es: '¡De una!', en: 'Nailed it!' }, desc: { es: 'Ganá 3 niveles al primer intento.', en: 'Win 3 levels on the first try.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 3) },
  { id: 'firsttry12', icon: '🧠', tier: 'gold', name: { es: 'Mente brillante', en: 'Bright mind' }, desc: { es: 'Ganá 12 niveles al primer intento.', en: 'Win 12 levels on the first try.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 12) },
  { id: 'persist', icon: '💪', tier: 'silver', name: { es: '¡No me rindo!', en: 'Never give up!' }, desc: { es: 'Ganá un nivel después de 5 intentos o más.', en: 'Win a level after 5 or more tries.' }, progress: () => p(doneLevels().filter((l) => (S().tries[l.id] ?? 0) >= 5).length, 1) },
  { id: 'home1', icon: '🏠', tier: 'bronze', name: { es: 'Científico en casa', en: 'Home scientist' }, desc: { es: 'Probá en casa un experimento del cuaderno.', en: 'Try one notebook experiment at home.' }, progress: () => p(count(S().tried), 1) },
  { id: 'home5', icon: '🔬', tier: 'silver', name: { es: 'Laboratorio familiar', en: 'Family lab' }, desc: { es: 'Probá 5 experimentos en casa.', en: 'Try 5 experiments at home.' }, progress: () => p(count(S().tried), 5) },
  { id: 'home15', icon: '🧪', tier: 'gold', name: { es: 'Gran científico', en: 'Great scientist' }, desc: { es: 'Probá 15 experimentos en casa.', en: 'Try 15 experiments at home.' }, progress: () => p(count(S().tried), 15) },
  { id: 'creator', icon: '✏️', tier: 'bronze', name: { es: 'Diseñador de niveles', en: 'Level designer' }, desc: { es: 'Creá y guardá tu propio nivel.', en: 'Create and save your own level.' }, progress: () => p(stat('created'), 1) },
  { id: 'sharer', icon: '🔗', tier: 'bronze', name: { es: 'Compartir es inventar', en: 'Sharing is inventing' }, desc: { es: 'Compartí el código de un nivel tuyo.', en: 'Share the code of one of your levels.' }, progress: () => p(stat('shared'), 1) },
  { id: 'guest', icon: '🎁', tier: 'bronze', name: { es: 'Nivel de regalo', en: 'Gift level' }, desc: { es: 'Jugá un nivel que te compartieron.', en: 'Play a level someone shared with you.' }, progress: () => p(stat('imported'), 1) },
  { id: 'slowmo', icon: '🐢', tier: 'bronze', name: { es: 'Ojo de científico', en: 'Scientist’s eye' }, desc: { es: 'Mirá un invento en cámara lenta.', en: 'Watch an invention in slow motion.' }, progress: () => p(stat('slowmo'), 1) },
  { id: 'fastfwd', icon: '🚀', tier: 'bronze', name: { es: '¡A toda máquina!', en: 'Full speed!' }, desc: { es: 'Mirá un invento a velocidad ×2.', en: 'Watch an invention at ×2 speed.' }, progress: () => p(stat('fastfwd'), 1) },
  { id: 'trails', icon: '〰️', tier: 'bronze', name: { es: 'Rastreador', en: 'Tracker' }, desc: { es: 'Activá el rastro para ver una trayectoria.', en: 'Turn on trails to see a trajectory.' }, progress: () => p(stat('trails'), 1) },
  // secret badges: found by experimenting
  { id: 'astronaut', icon: '🧑‍🚀', tier: 'special', secret: true, name: { es: 'Astronauta', en: 'Astronaut' }, desc: { es: 'Probaste un invento con la gravedad de la Luna o del espacio.', en: 'You ran an invention with Moon or space gravity.' }, progress: () => p(stat('lowgrav'), 1) },
  { id: 'vacuum', icon: '🫙', tier: 'special', secret: true, name: { es: 'Sin aire', en: 'No air' }, desc: { es: 'Hiciste funcionar un invento en el vacío.', en: 'You ran an invention in a vacuum.' }, progress: () => p(stat('vacuum'), 1) },
  { id: 'party', icon: '🎈', tier: 'special', secret: true, name: { es: 'Fiesta de globos', en: 'Balloon party' }, desc: { es: 'Reventaste 3 globos en una sola corrida.', en: 'You popped 3 balloons in a single run.' }, progress: () => p(stat('popsRun'), 3) },
  { id: 'boing', icon: '🦘', tier: 'special', secret: true, name: { es: 'Superrebote', en: 'Super bounce' }, desc: { es: '5 rebotes en trampolín en una sola corrida.', en: 'You got 5 trampoline bounces in a single run.' }, progress: () => p(stat('boingsRun'), 5) },
  { id: 'domino20', icon: '🀱', tier: 'special', secret: true, name: { es: 'Efecto dominó', en: 'Domino effect' }, desc: { es: 'Tiraste 20 dominós en una sola corrida.', en: 'You toppled 20 dominoes in a single run.' }, progress: () => p(stat('dominoRun'), 20) },
]).filter((a) => EDITOR_ENABLED || !EDITOR_BADGES.includes(a.id));

// ------------------------------------------------------------------ ranks & XP
export const RANKS: { xp: number; icon: string; name: LStr }[] = [
  { xp: 0, icon: '🔩', name: { es: 'Aprendiz', en: 'Apprentice' } },
  { xp: 120, icon: '🔧', name: { es: 'Ayudante de taller', en: 'Workshop helper' } },
  { xp: 300, icon: '⚙️', name: { es: 'Mente inventora', en: 'Inventive mind' } },
  { xp: 550, icon: '🚀', name: { es: 'Ingenio en marcha', en: 'Genius in motion' } },
  { xp: 850, icon: '🏆', name: { es: 'Genio del taller', en: 'Workshop genius' } },
  { xp: 1200, icon: '🕰️', name: { es: 'Guardián del Gran Reloj', en: 'Keeper of the Great Clock' } },
  { xp: 1700, icon: '👑', name: { es: 'Leyenda de Chispa', en: 'Spark legend' } },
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
