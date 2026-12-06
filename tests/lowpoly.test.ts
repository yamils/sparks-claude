import { describe, expect, it } from 'vitest';
import { gem, icosphere, rock, shard, type Mesh } from '../src/render/lowpoly';

const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** every face points outward (so the hidden half is culled) and every edge is shared by exactly two faces (no holes) */
function solid(m: Mesh) {
  const edges = new Map<string, number>();
  // measured from the middle of the solid (a shard's origin is on its base, not inside it)
  const mid = [0, 1, 2].map((k) => m.v.reduce((a, p) => a + p[k], 0) / m.v.length);
  for (const [a, b, c] of m.f) {
    const A = m.v[a], B = m.v[b], C = m.v[c];
    const n = cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
    const ctr = [(A[0] + B[0] + C[0]) / 3 - mid[0], (A[1] + B[1] + C[1]) / 3 - mid[1], (A[2] + B[2] + C[2]) / 3 - mid[2]];
    expect(n[0] * ctr[0] + n[1] * ctr[1] + n[2] * ctr[2]).toBeGreaterThan(0);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; edges.set(k, (edges.get(k) ?? 0) + 1); }
  }
  for (const n of edges.values()) expect(n).toBe(2);
}

describe('low-poly solids', () => {
  it('spheres of 20, 80 and 320 triangles, closed and facing out, corners on the unit sphere', () => {
    for (const [d, n] of [[0, 20], [1, 80], [2, 320]]) {
      const m = icosphere(d);
      expect(m.f.length).toBe(n);
      for (const p of m.v) expect(Math.hypot(...p)).toBeCloseTo(1, 6);
      solid(m);
    }
  });
  it('rocks and crystals are closed and face out too', () => {
    solid(rock(1, 3, 0.34));
    solid(gem(7, 1.6, 0.95));
  });
  it('a rock is the same every time (no flicker between frames)', () => {
    expect(rock(1, 3, 0.34)).toEqual(rock(1, 3, 0.34));
  });
});

describe('crystal shards', () => {
  it('are closed and face out', () => {
    solid(shard(6, 40, 14, 10));
    solid(shard(5, 20, 8, 6));
  });
});
