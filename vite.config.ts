import { defineConfig, type Plugin } from 'vite';

/**
 * Writes precache.json: every file of the build the offline service worker (public/sw.js) must
 * download on install. The game loads parts of itself on demand (code splitting: levels, the game
 * board, the notebook, the story…), and those chunks are not named in index.html, so the worker
 * reads this list instead. Font fallbacks (.woff) are left out: every browser that runs the game
 * reads .woff2.
 */
function precacheManifest(): Plugin {
  return {
    name: 'chispa-precache-manifest',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !f.endsWith('.map') && !f.endsWith('.woff')).sort();
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify({ files }, null, 1) });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [precacheManifest()],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  test: { environment: 'node', testTimeout: 60000, include: ['tests/**/*.test.ts'] },
} as any);
