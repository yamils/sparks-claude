// Dev tool: npx vitest run scripts/tune.test.ts  (LEVEL=w1-2 to filter, TRACE=1 for trajectories)
import { it } from 'vitest';
import { LEVELS } from '../src/levels';
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
it('tune', () => {
  const only = process.env.LEVEL;
  for (const lv of LEVELS) {
    if (only && !lv.id.startsWith(only)) continue;
    const all = [...lv.parts, ...(lv.solution ?? [])];
    const bad = all.filter((p) => !placementValid(p, all)).map((p) => `${p.t}@${p.x},${p.y}`);
    const run = (parts: typeof all) => {
      const sim = new Simulation({ parts, goals: lv.goals, gravity: lv.gravity, air: lv.air });
      const tr: string[] = [];
      while (!sim.won && sim.steps < 25 * STEPS_PER_SEC) {
        sim.step();
        if (process.env.TRACE && sim.steps % 30 === 0) tr.push(sim.parts.filter(p => p.alive && ['ball','steelball','balloon','crate'].includes(p.type)).map(p => `${p.type[0]}${p.main.position.x.toFixed(0)},${p.main.position.y.toFixed(0)}`).join(' '));
      }
      return { sim, tr };
    };
    const base = run(lv.parts).sim;
    const { sim, tr } = run(all);
    console.log(`${lv.id.padEnd(5)} ${sim.won ? 'WIN ' : 'fail'} t=${sim.time.toFixed(1)}s sparks=${sim.sparksGot}/${sim.sparksTotal} baseline=${base.won ? 'WINS(BAD)' : 'ok'} ${bad.length ? 'OVERLAP:' + bad.join(' ') : ''}`);
    if (tr.length) console.log('   ' + tr.join(' | '));
  }
});
