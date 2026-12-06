import { uic } from './uiIcons';
import { L, T } from '../i18n';
import { isAdult } from '../storage';
import { h, modal, toast } from './dom';

/**
 * Parental gate (Google Play "Designed for Families"): a grown-up question that
 * stands before anything meant for adults — the families section, links that
 * leave the app, erasing progress. Nothing is recorded or sent anywhere; a pass
 * is only remembered in memory for a short while, so an adult browsing the
 * families section isn't asked twice in a row.
 */
const GRACE_MS = 90_000;
const ADULT_GRACE_MS = 10 * 60_000;
const LOCK_MS = 30_000;
let lockedUntil = 0;
const WAIT = { es: 'Esperá un ratito y probá de nuevo.', en: 'Wait a little and try again.', pt: 'Espere um pouquinho e tente de novo.', fr: 'Attendez un petit moment et réessayez.', it: 'Aspetta un attimo e riprova.' };
let passedAt = 0;

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** A two-digit × one-digit multiplication with four plausible answers. */
export function gateQuestion() {
  const a = rnd(12, 19), b = rnd(3, 9);
  const ok = a * b;
  const opts = new Set<number>([ok]);
  for (const d of [a, -a, b, -b, 10, -10, 1, -1].sort(() => Math.random() - 0.5)) {
    if (opts.size >= 4) break;
    if (ok + d > 0) opts.add(ok + d);
  }
  return { a, b, ok, options: [...opts].sort(() => Math.random() - 0.5) };
}

/** Resolves true when an adult answered correctly (or did so a moment ago). */
export function adultGate(): Promise<boolean> {
  // always asked (a kid could be on a grown-up's profile), but a pass lasts longer for adult
  // profiles so grown-ups aren't asked again and again
  if (Date.now() - passedAt < (isAdult() ? ADULT_GRACE_MS : GRACE_MS)) return Promise.resolve(true);
  // a wrong answer locks the gate for a while: guessing among four answers would be too easy
  if (Date.now() < lockedUntil) { toast(`🔒 ${L(WAIT)}`); return Promise.resolve(false); }
  return new Promise((res) => {
    let settled = false;
    const done = (v: boolean) => { if (settled) return; settled = true; if (v) passedAt = Date.now(); res(v); };
    const q = gateQuestion();
    let close = () => {};
    const box = h('div', { class: 'gate', role: 'group', 'aria-label': T('gateTitle') },
      h('div', { class: 'gate-head' }, h('span', { class: 'gate-lock', 'aria-hidden': 'true' }, uic('lock')), h('h3', {}, T('gateTitle'))),
      h('p', { class: 'gate-why' }, T('gateWhy')),
      h('p', { class: 'gate-q' }, T('gateAsk', { a: String(q.a), b: String(q.b) })),
      h('div', { class: 'gate-opts' }, ...q.options.map((n) => h('button', { class: 'btn big gate-opt', onclick: () => {
        done(n === q.ok);
        close();
        if (n !== q.ok) { lockedUntil = Date.now() + LOCK_MS; toast(`🔒 ${T('gateWrong')}`); }
      } }, String(n)))),
      h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => { done(false); close(); } }, T('back'))));
    close = modal(box, { onClose: () => done(false) });
  });
}

/** Opens a link outside the app, only after the parental gate. */
export async function openExternal(url: string) {
  if (!(await adultGate())) return;
  window.open(url, '_blank', 'noopener');
}
