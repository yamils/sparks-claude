/**
 * Illustrations for the story scenes (made in the author's Canva project, following
 * docs/ESTILO.md). Each world has an arrival picture that its closing scene reuses, except the
 * two big finales, which have their own. Vite turns every file into a hashed asset under
 * assets/, so the offline worker precaches them; nothing is downloaded until a scene shows it.
 */
const files = import.meta.glob('./assets/story/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const ART: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) ART[path.slice(path.lastIndexOf('/') + 1, -5)] = url;

/** The picture for a scene id ('prologue', 'w3-in', 'w6-out'…), or undefined if it has none. */
export function sceneArt(id: string): string | undefined {
  if (ART[id]) return ART[id];
  const m = /^(w\d+)-(in|out)$/.exec(id);
  return m ? ART[m[1]] : undefined;
}

/** every illustration, for tests */
export const ART_KEYS = Object.keys(ART);
