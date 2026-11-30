/**
 * The level data (layouts, texts, briefs) is the biggest part of the game's code, so it is not
 * part of the first download: the title screen only needs ./meta.ts. It loads in the background
 * right after start-up and is awaited by whatever needs it (a level, the level list, the notebook).
 * The service worker precaches it, so it is there offline too.
 */
type Levels = typeof import('./all');

let mod: Levels | null = null;
let pending: Promise<Levels> | null = null;

export function loadLevels(): Promise<Levels> {
  if (mod) return Promise.resolve(mod);
  pending ??= import('./all').then((m) => (mod = m), (e) => { pending = null; throw e; });
  return pending;
}

/** the level data if it already arrived, else null */
export const levelsNow = (): Levels | null => mod;
