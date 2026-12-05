/**
 * Illustrations for the story scenes (made in the author's Canva project, following
 * docs/ESTILO.md). Each world has an arrival picture; the picture changes along a scene when the
 * story does (LINE_ART): finding the piece, the next clue (which shows where we go next), a
 * twist… Vite turns every file into a hashed asset under assets/, so the offline worker precaches
 * them; nothing is downloaded until a scene shows it.
 */
const files = import.meta.glob('./assets/story/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const ART: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) ART[path.slice(path.lastIndexOf('/') + 1, -5)] = url;

/**
 * From which line (0-based) a scene shows another picture, and which one (a file in
 * assets/story without .webp). Until the first change, the scene's own picture (sceneKey).
 * A clue that sends us to the next world shows that world's picture, as a teaser.
 */
export const LINE_ART: Record<string, Record<number, string>> = {
  prologue: { 1: 'prologue-trip', 2: 'prologue-festival', 3: 'prologue-help', 4: 'w1' },
  'w1-out': { 0: 'w1-out', 2: 'w2' },
  'w2-out': { 0: 'w2-out', 2: 'w3' },
  'w3-out': { 0: 'w3-out', 2: 'w4' },
  'w4-out': { 0: 'w4-out', 1: 'w5' },
  'w5-out': { 0: 'w5-out', 1: 'w5-dark', 2: 'w6' },
  'w6-out': { 2: 'w6-postcard', 3: 'w7' },
  'w7-out': { 0: 'w7-out', 1: 'w7-clock' },
  'w8-out': { 0: 'w8-out', 2: 'w9' },
  'w9-out': { 0: 'w9-out', 1: 'w9-sun', 2: 'w10' },
  'w10-out': { 0: 'w10-ring', 1: 'w10-out', 3: 'prologue' },
};

/** the scene's own picture file: its own one, or its world's arrival picture */
function sceneKey(id: string): string | undefined {
  if (ART[id]) return id;
  const m = /^(w\d+)-(in|out)$/.exec(id);
  return m && ART[m[1]] ? m[1] : undefined;
}

/** the picture file shown with line `i` of a scene */
export function lineArtKey(id: string, i: number): string | undefined {
  let key = sceneKey(id);
  const changes = LINE_ART[id] ?? {};
  for (let k = 0; k <= i; k++) if (changes[k]) key = changes[k];
  return key;
}

/** The picture for line `i` of a scene ('prologue', 'w3-in', 'w6-out'…), or undefined if it has none. */
export const lineArt = (id: string, i: number) => { const k = lineArtKey(id, i); return k ? ART[k] : undefined; };

/** The scene's cover (its first line's picture): the notebook's story cards use it. */
export const sceneArt = (id: string) => lineArt(id, 0);

/** every illustration, for tests */
export const ART_KEYS = Object.keys(ART);
