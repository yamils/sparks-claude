// Dev tool: tries the player's part of a grand finale at many positions and angles and lists the
// ones that win.   ID=g2 X=500:640:20 Y=744 A=0,15,30 npx vite-node scripts/finale-sweep.ts
import { runHeadless } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { FINALES } from '../src/levels/finales';

const lv = FINALES.find((f) => f.id === process.env.ID)!;
const range = (s: string) => { if (s.includes(':')) { const [a, b, st] = s.split(':').map(Number); const o = []; for (let v = a; v <= b; v += st) o.push(v); return o; } return s.split(',').map(Number); };
const base = lv.solution![0];
const xs = range(process.env.X ?? String(base.x)), ys = range(process.env.Y ?? String(base.y)), as = range(process.env.A ?? String(base.a ?? 0));
const ws = process.env.WW ? range(process.env.WW) : [base.w];
for (const x of xs) for (const y of ys) for (const a of as) for (const w of ws) {
  const p = { ...base, x, y, a, ...(w ? { w } : {}) };
  const all = [...lv.parts, p];
  if (!all.every((q) => placementValid(q, all))) continue;
  const sim = runHeadless({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air }, 14);
  const g = sim.goalStatus().map((v) => (v ? '✓' : '·')).join('');
  if (sim.won || process.env.ALL) console.log(`${sim.won ? 'WIN ' : '    '}x=${x} y=${y} a=${a}${w ? ` w=${w}` : ''} t=${sim.time.toFixed(1)} ${g} sparks ${sim.sparksGot}`);
}
