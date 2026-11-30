import { CATALOG } from './core/catalog';
import type { CustomLevel, Placement } from './core/types';

const PREFIX = 'CHISPA1:';

const b64 = {
  enc: (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))),
};

/** Turns a custom level into a short text code that can be pasted anywhere. */
export function encodeLevel(c: CustomLevel) {
  const body = { n: c.name, g: c.goals, p: c.parts.map(({ t, x, y, a, w, f, off, x2, y2, px, py }) => ({ t, x, y, a, w, f, off, x2, y2, px, py })), i: c.inventory, gr: c.gravity, ai: c.air };
  return PREFIX + b64.enc(JSON.stringify(body));
}

/** Parses and validates a shared code. Returns null if anything looks wrong. */
export function decodeLevel(code: string): CustomLevel | null {
  try {
    const raw = code.trim();
    if (!raw.startsWith(PREFIX)) return null;
    const o = JSON.parse(b64.dec(raw.slice(PREFIX.length)));
    if (!o || !Array.isArray(o.p) || !Array.isArray(o.g) || o.p.length > 200) return null;
    const parts: Placement[] = [];
    for (const p of o.p) {
      if (!p || !Object.prototype.hasOwnProperty.call(CATALOG, p.t) || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
      const q: Placement = { t: p.t, x: +p.x, y: +p.y, lock: true };
      if (Number.isFinite(p.a)) q.a = +p.a;
      if (Number.isFinite(p.w)) q.w = Math.max(40, Math.min(480, +p.w));
      if (p.f) q.f = true;
      if (p.off) q.off = true;
      // links (belt, cord): the second end and the wheel a cord runs over
      if (CATALOG[q.t].link) {
        if (!Number.isFinite(p.x2) || !Number.isFinite(p.y2)) return null;
        q.x2 = +p.x2; q.y2 = +p.y2;
        if (q.t === 'cord' && Number.isFinite(p.px) && Number.isFinite(p.py)) { q.px = +p.px; q.py = +p.py; }
      }
      parts.push(q);
    }
    const WHO = ['puppy', 'hamster', 'bird'];
    const goals = o.g.filter((g: any) => g && (['inBasket', 'popBalloons', 'lampOn', 'dominoes'].includes(g.type) || (g.type === 'happy' && WHO.includes(g.who))))
      .map((g: any) => (g.type === 'inBasket' && Object.prototype.hasOwnProperty.call(CATALOG, g.target) ? { type: 'inBasket', target: g.target } : g.type === 'happy' ? { type: 'happy', who: g.who } : { type: g.type }));
    const inventory: CustomLevel['inventory'] = {};
    for (const [k, v] of Object.entries(o.i ?? {})) if (Object.prototype.hasOwnProperty.call(CATALOG, k) && Number.isFinite(v)) inventory[k as keyof typeof CATALOG] = Math.max(0, Math.min(9, Number(v)));
    return {
      id: `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`,
      name: String(o.n ?? 'Nivel').slice(0, 40), goals, parts, inventory,
      gravity: Number.isFinite(o.gr) ? Math.max(0, Math.min(3, o.gr)) : undefined,
      air: Number.isFinite(o.ai) ? Math.max(0, Math.min(3, o.ai)) : undefined,
      updated: Date.now(),
    };
  } catch {
    return null;
  }
}
