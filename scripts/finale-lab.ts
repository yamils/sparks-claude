// Dev tool for the grand finales (src/levels/finales.ts): runs a draft with its whole machine
// and prints where the moving parts go, which goals are met and whether it wins; then checks that
// it does NOT win without the player's part.   ID=g1 npx vite-node scripts/finale-lab.ts
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { CATALOG } from '../src/core/catalog';
import { FINALES } from '../src/levels/finales';

const ids = process.env.ID ? process.env.ID.split(',') : FINALES.map((f) => f.id);
for (const lv of FINALES.filter((f) => ids.includes(f.id))) {
  const all = [...lv.parts, ...(lv.solution ?? [])];
  const bad = all.filter((p) => !placementValid(p, all));
  if (bad.length) console.log(`${lv.id} INVALID`, bad.map((p) => `${p.t}@${p.x},${p.y}`).join(' '));
  const sim = new Simulation({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air });
  const max = Number(process.env.SEC ?? 25) * STEPS_PER_SEC;
  const every = STEPS_PER_SEC / 2;
  while (!sim.won && sim.steps < max) {
    sim.step();
    if (process.env.TRACE && sim.steps % every === 0) {
      const dyn = sim.parts.filter((p) => p.alive && CATALOG[p.type].dynamic && p.type !== 'domino' && p.type !== 'pin').map((p) => `${p.type}@${Math.round(p.main.position.x)},${Math.round(p.main.position.y)}`);
      const dom = sim.parts.filter((p) => p.type === 'domino' || p.type === 'pin');
      const fallen = dom.filter((p) => Math.abs(Math.sin(p.main.angle)) > 0.5).length;
      console.log(`  t=${sim.time.toFixed(1)} ${dyn.join(' ')}${dom.length ? ` dom ${fallen}/${dom.length}` : ''} goals ${sim.goalStatus().map((g) => (g ? '✓' : '·')).join('')}`);
    }
  }
  console.log(`${lv.id} ${sim.won ? 'WINS' : 'fails'} at ${sim.time.toFixed(1)}s goals ${sim.goalStatus().map((g) => (g ? '✓' : '·')).join('')} sparks ${sim.sparksGot}`);
  const without = new Simulation({ parts: lv.parts, goals: lv.goals, gravity: lv.gravity, air: lv.air });
  while (!without.won && without.steps < max) without.step();
  console.log(`${lv.id} without the player's part: ${without.won ? 'WINS (bad)' : 'fails (good)'}`);
}
