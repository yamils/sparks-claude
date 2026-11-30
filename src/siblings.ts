import { T, type Key } from './i18n';
import { deviceSettings, listPlayers, readPlayer, store } from './storage';

/**
 * "Comparar entre hermanos en este dispositivo" (opt-in by a grown-up, off by default).
 * When it is on and more than one kid plays on this device, the win screen and the level card show
 * ONE friendly line about how a sibling solved that level. Rules:
 *  - always positive: no ranking, no "you lost", the other kid's way is something to ask about;
 *  - only siblings who already solved the level are mentioned (nothing about the others);
 *  - only this device's saves are read: nothing leaves it.
 */
export interface Kid { name: string; solved: boolean; parts?: number }

const t = (k: Key, v: Record<string, string | number>) =>
  T(k, Object.fromEntries(Object.entries(v).map(([x, y]) => [x, String(y)])));

const names = (list: Kid[]) =>
  list.length === 1 ? list[0].name
    : list.length === 2 ? t('sibAnd', { a: list[0].name, b: list[1].name })
      : t('sibMany', { a: list[0].name, k: list.length - 1 });

/**
 * The one line for the win screen (`me.solved` true) or the level card. Null when there is
 * nothing nice to say (nobody else solved it).
 */
export function siblingLine(me: Kid, others: Kid[], short = false): string | null {
  const solved = others.filter((k) => k.solved && k.name);
  if (!solved.length) return null;
  // compare part counts only with one sibling who has one (the closest to mine, so it reads as a peer)
  const counted = solved.filter((k) => k.parts !== undefined);
  if (short) {
    const k = counted[0];
    return k && solved.length === 1 ? t('sibCardParts', { n: k.name, a: k.parts! }) : t(solved.length > 1 ? 'sibCardMany' : 'sibCard', { n: names(solved) });
  }
  if (!me.solved) return t(solved.length > 1 ? 'sibAheadMany' : 'sibAhead', { n: names(solved) });
  if (me.parts !== undefined && counted.length) {
    const k = [...counted].sort((a, b) => Math.abs(a.parts! - me.parts!) - Math.abs(b.parts! - me.parts!))[0];
    const v = { n: k.name, a: k.parts!, b: me.parts };
    return k.parts! > me.parts ? t('sibFewer', v) : k.parts === me.parts ? t('sibSame', v) : t('sibMore', v);
  }
  return t(solved.length > 1 ? 'sibAlsoMany' : 'sibAlso', { n: names(solved) });
}

/** The other kids on this device, as seen for one level (empty unless a grown-up turned it on). */
export function siblingsFor(level: string): Kid[] {
  if (!deviceSettings().siblings) return [];
  const ps = listPlayers();
  if (ps.length < 2) return [];
  return ps.filter((p) => !p.current && p.name.trim()).map((p) => {
    const d = readPlayer(p.id);
    return { name: p.name.trim(), solved: (d.stars[level] ?? 0) > 0, parts: d.parts?.[level] };
  });
}

/** The line for this player and level, or null (setting off, one player, or nobody else solved it). */
export function siblingLineFor(level: string, short = false): string | null {
  const others = siblingsFor(level);
  if (!others.length) return null;
  const s = store();
  return siblingLine({ name: s.profile.name, solved: (s.stars[level] ?? 0) > 0, parts: s.parts?.[level] }, others, short);
}
