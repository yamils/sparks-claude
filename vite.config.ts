import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';


/** the contact address of public/privacidad.html (its first mailto: link) */
function contactAddress() {
  const m = /mailto:([^"?<\s]+)/.exec(readFileSync(new URL('./public/privacidad.html', import.meta.url), 'utf8'));
  return m ? m[1] : '';
}

/**
 * Writes precache.json: every file of the build the offline service worker (public/sw.js) must
 * download on install. The game loads parts of itself on demand (code splitting: levels, the game
 * board, the notebook, the story…), and those chunks are not named in index.html, so the worker
 * reads this list instead. Font fallbacks (.woff) are left out: every browser that runs the game
 * reads .woff2.
 */
function precacheManifest(): Plugin {
  let buildId = 'dev';
  return {
    name: 'chispa-precache-manifest',
    apply: 'build',
    generateBundle(_opts, bundle) {
      // chunks made only of Capacitor code run only inside the Android app (src/native.ts): the
      // web version never loads them, so the offline worker does not download them either
      const nativeOnly = (f: string) => {
        const c = bundle[f] as { type: string; moduleIds?: string[] };
        return c.type === 'chunk' && !!c.moduleIds?.length && c.moduleIds.every((m) => m.includes('/node_modules/@capacitor/'));
      };
      const files = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !f.endsWith('.map') && !f.endsWith('.woff') && !nativeOnly(f)).sort();
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify({ files }, null, 1) });
      buildId = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
    },
    // the worker's cache name changes with every build (public/sw.js has a __BUILD__ token)
    writeBundle(opts) {
      const sw = join(opts.dir ?? 'dist', 'sw.js');
      if (existsSync(sw)) writeFileSync(sw, readFileSync(sw, 'utf8').replace('__BUILD__', buildId));
    },
  };
}

// shown in Settings › About (and in feedback) so testers can say which version they played
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
const stamp = new Date().toISOString().slice(0, 10);
// the build number on GitHub Actions (the Android workflow uses it as versionCode too)
const build = process.env.ANDROID_VERSION_CODE ?? process.env.GITHUB_RUN_NUMBER ?? '';

/**
 * Text size (Settings › Accessibility): every font size in the CSS becomes `calc(<size> * var(--ts, 1))`,
 * so one variable on <html> grows all the text and the layout reflows around it (pagers show fewer
 * cards, dialogs rearrange or scale to fit). Sizes in px only; the board is drawn on a canvas apart.
 */
const scalePx = (v: string) => v.replace(/(-?\d*\.?\d+)px/g, (_m, n) => `calc(${n}px * var(--ts, 1))`);
const textScale = {
  postcssPlugin: 'taller-text-scale',
  Declaration(decl: { prop: string; value: string }) {
    if (decl.value.includes('var(--ts')) return;
    if (decl.prop === 'font-size') decl.value = scalePx(decl.value);
    // the shorthand: only its size (the token right before "/line-height" or the family)
    else if (decl.prop === 'font') decl.value = decl.value.replace(/(^|\s)(\d*\.?\d+)px(?=\s*\/|\s)/, (_m, sp, n) => `${sp}calc(${n}px * var(--ts, 1))`);
  },
};

export default defineConfig({
  css: { postcss: { plugins: [textScale] } },
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(`${pkg.version}${build ? ` (${build})` : ''} · ${stamp}`),
    // the families' contact address: the one published in the privacy policy (one place to change it)
    __CONTACT__: JSON.stringify(contactAddress()),
  },
  plugins: [precacheManifest()],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', testTimeout: 60000, include: ['tests/**/*.test.ts'] },
} as any);
