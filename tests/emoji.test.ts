import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The Android app runs on Android 7+ and the emoji come from the phone's own font: emoji newer
// than Emoji 12 (Android 10) show as an empty box on many phones still in use. Keep to older ones.
const NEWER = (o: number) =>
  (o >= 0x1fa70 && o <= 0x1faff && ![0x1fa70, 0x1fa71, 0x1fa72, 0x1fa73, 0x1fa78, 0x1fa79, 0x1fa7a, 0x1fa80, 0x1fa81, 0x1fa82, 0x1fa90, 0x1fa91, 0x1fa92, 0x1fa93, 0x1fa94, 0x1fa95].includes(o)) ||
  (o >= 0x1f000 && o <= 0x1f0ff && o !== 0x1f004 && o !== 0x1f0cf) || // mahjong, domino and card tiles: not emoji
  [0x1f972, 0x1f977, 0x1f978, 0x1f90c, 0x1f9a3, 0x1f9a4, 0x1f9ab, 0x1f9ac, 0x1f9ad, 0x1f9cb, 0x1f6d6, 0x1f6d7, 0x1f6dd, 0x1f6de, 0x1f6df, 0x1f979, 0x1f7f0, 0x1f9cc].includes(o);

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : /\.(ts|json|html)$/.test(f) ? [p] : [];
});

describe('emoji', () => {
  it('only uses emoji that phones from Android 10 on can draw', () => {
    const bad: string[] = [];
    for (const f of [...files('src'), ...files('public').filter((f) => f.endsWith('.html'))]) {
      for (const ch of readFileSync(f, 'utf8')) if (NEWER(ch.codePointAt(0)!)) bad.push(`${f}: ${ch}`);
    }
    expect(bad).toEqual([]);
  });
});
