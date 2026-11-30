// Regenerates src/levels/meta.gen.ts. The menus use it so the title screen can show progress
// without downloading all the level data (they load it on demand, see src/levels/load.ts).
//   npx vite-node scripts/gen-level-meta.ts
// tests/levelmeta.test.ts fails (and names this command) whenever a level is added, moved or renamed.
import { writeFileSync } from 'node:fs';
import { metaSource } from './level-meta';

writeFileSync(new URL('../src/levels/meta.gen.ts', import.meta.url), metaSource());
console.log('src/levels/meta.gen.ts updated');
