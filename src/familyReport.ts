import type { LevelData } from './core/types';
import { L, getLang } from './i18n';
import { WORLDS, type World } from './levels/worlds';
import { LEVEL_META } from './levels/meta';
import type { SaveData } from './storage';
import { lastWeek, playTotal, playWeek } from './wellbeing';

/**
 * What the families panel ("Lo que aprendió") shows, computed from one player's save on this
 * device. Pure functions (no DOM): see tests/family.test.ts.
 */

/** "del péndulo", "de la gravedad" / "the “Pendulum” experiment" */
export function ofConcept(title: string, lang = getLang()): string {
  const tt = title.trim();
  if (lang === 'en') return `the “${tt}” experiment`;
  if (lang === 'pt') return `do experimento “${tt}”`;
  if (lang === 'fr') return `de l’expérience « ${tt} »`;
  if (lang === 'it') return `dell’esperimento “${tt}”`;
  if (!/^[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(tt)) return `de “${tt}”`;
  const low = tt[0].toLowerCase() + tt.slice(1);
  return low.startsWith('el ') ? `del ${low.slice(3)}` : `de ${low}`;
}

/** The experiment to suggest: the latest level won whose home experiment hasn't been tried yet. */
export function suggestedLevel(levels: LevelData[], stars: Record<string, number>, tried: Record<string, boolean>): LevelData | null {
  const won = levels.filter((l) => (stars[l.id] ?? 0) > 0 && L(l.concept?.home));
  return [...won].reverse().find((l) => !tried[l.id]) ?? won[won.length - 1] ?? null;
}

/** many tries before the first win: Chispa offers help at 7 and shows the ghost part at 10 (see game.ts) */
export const STUCK_TRIES = 7;
export const GHOST_TRIES = 10;

export interface StuckLevel { id: string; label: string; title: string; tries: number; ghost: boolean; solved: boolean }
export interface FamilyReport {
  ideas: { world: World; titles: string[] }[];
  tried: string[];
  homeAvailable: number;
  stars: number;
  starsMax: number;
  solved: number;
  elegant: number;
  otherWay: number;
  badges: number;
  weekSec: number;
  totalSec: number;
  week: { day: string; sec: number }[];
  stuck: StuckLevel[];
  suggestion: LevelData | null;
}

/** Everything the panel shows, from one player's save (pure: easy to test). */
export function familyReport(d: SaveData, levels: LevelData[], now: number): FamilyReport {
  const won = (l: LevelData) => (d.stars[l.id] ?? 0) > 0;
  const labelOf = new Map<string, string>();
  for (const w of WORLDS) levels.filter((l) => l.world === w.n).forEach((l, i) => labelOf.set(l.id, `${w.n}-${i + 1}`));
  const ideas = WORLDS.map((world) => {
    const titles = [...new Set(levels.filter((l) => l.world === world.n && won(l)).map((l) => L(l.concept.title)).filter(Boolean))];
    return { world, titles };
  }).filter((x) => x.titles.length);
  const withHome = levels.filter((l) => won(l) && L(l.concept.home));
  const stuck = levels
    .filter((l) => (d.tries[l.id] ?? 0) >= STUCK_TRIES)
    .map((l) => ({ id: l.id, label: labelOf.get(l.id) ?? l.id, title: L(l.title), tries: d.tries[l.id], ghost: d.tries[l.id] >= GHOST_TRIES && !!l.solution?.length, solved: won(l) }))
    .sort((a, b) => Number(a.solved) - Number(b.solved) || b.tries - a.tries);
  const play = d.play ?? {};
  return {
    ideas,
    tried: levels.filter((l) => d.tried[l.id]).map((l) => L(l.concept.title)),
    homeAvailable: withHome.length,
    stars: LEVEL_META.reduce((a, l) => a + (d.stars[l.id] ?? 0), 0),
    starsMax: LEVEL_META.length * 3,
    solved: levels.filter(won).length,
    elegant: Object.values(d.elegant).filter(Boolean).length,
    otherWay: Object.values(d.otherWay ?? {}).filter(Boolean).length,
    badges: Object.keys(d.achievements).length,
    weekSec: playWeek(play, now),
    totalSec: Math.max(d.playAll ?? 0, playTotal(play)),
    week: lastWeek(play, now),
    stuck,
    suggestion: suggestedLevel(levels, d.stars, d.tried),
  };
}


/** "45 min", "1 h 20 min" */
export function fmtTime(sec: number, lang = getLang()): string {
  const m = Math.floor(sec / 60);
  if (m < 1) return sec > 0 ? (lang === 'en' ? 'under 1 min' : lang === 'fr' ? 'moins d’1 min' : lang === 'it' ? 'meno di 1 min' : 'menos de 1 min') : '0 min';
  const hh = Math.floor(m / 60), mm = m % 60;
  return hh ? (mm ? `${hh} h ${mm} min` : `${hh} h`) : `${mm} min`;
}
