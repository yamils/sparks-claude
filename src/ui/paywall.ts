// "El taller completo": the one-time unlock screen (logic in src/purchase.ts).
// Kids may open it (they tap a closed world), but only a grown-up can buy: the button asks the
// parental gate first. No timers, no "last chance", no pressure (Google Play Families policy).
import './paywall.css';
import { L } from '../i18n';
import type { LStr } from '../core/types';
import { WORLDS } from '../levels/worlds';
import { metaOfWorld } from '../levels/meta';
import { FREE_WORLDS, buy, fullOwned, loadPrice, restore } from '../purchase';
import { adultGate } from './gate';
import { h, modal, toast } from './dom';
import { TALLER_URL, uic } from './uiIcons';

const P: Record<string, LStr> = {
  title: { es: 'El taller completo', en: 'The full workshop', pt: 'A oficina completa' },
  sub: { es: 'Abrí la caja de herramientas del Abuelo Yamil', en: 'Open Grandpa Yamil’s toolbox', pt: 'Abra a caixa de ferramentas do Vovô Yamil' },
  worlds: { es: '{w} mundos más y {l} niveles nuevos', en: '{w} more worlds and {l} new levels', pt: 'Mais {w} mundos e {l} fases novas' },
  story: { es: 'Toda la historia: el Gran Invento y el Gran Reloj', en: 'The whole story: the Great Invention and the Great Clock', pt: 'A história inteira: a Grande Invenção e o Grande Relógio' },
  parts: { es: 'Poleas, cohetes, agua, engranajes, luz y planetas', en: 'Pulleys, rockets, water, gears, light and planets', pt: 'Polias, foguetes, água, engrenagens, luz e planetas' },
  once: { es: 'Un solo pago, para siempre. Sin suscripción y sin publicidad.', en: 'One payment, forever. No subscription, no ads.', pt: 'Um só pagamento, para sempre. Sem assinatura e sem publicidade.' },
  family: { es: 'Sirve para todos los jugadores de este dispositivo.', en: 'Works for every player on this device.', pt: 'Vale para todos os jogadores deste aparelho.' },
  buy: { es: 'Desbloquear', en: 'Unlock', pt: 'Desbloquear' },
  restore: { es: 'Ya lo compré', en: 'I already bought it', pt: 'Já comprei' },
  kids: { es: 'Pedile a un adulto que lo vea con vos.', en: 'Ask a grown-up to look at it with you.', pt: 'Peça para um adulto ver com você.' },
  thanks: { es: '¡Gracias! El taller completo ya está abierto.', en: 'Thank you! The full workshop is open.', pt: 'Obrigado! A oficina completa já está aberta.' },
  pending: { es: 'El pago está en camino: el taller se abre apenas Google Play lo confirme.', en: 'The payment is on its way: the workshop opens as soon as Google Play confirms it.', pt: 'O pagamento está a caminho: a oficina abre assim que o Google Play confirmar.' },
  fail: { es: 'No se pudo completar. Revisá la conexión y probá de nuevo.', en: 'It could not be completed. Check the connection and try again.', pt: 'Não deu para concluir. Confira a conexão e tente de novo.' },
  none: { es: 'No encontramos una compra en esta cuenta de Google Play.', en: 'No purchase was found on this Google Play account.', pt: 'Não encontramos uma compra nesta conta do Google Play.' },
  owned: { es: 'Ya tenés el taller completo. ¡A inventar!', en: 'You already have the full workshop. Happy inventing!', pt: 'Você já tem a oficina completa. Bora inventar!' },
  menu: { es: 'El taller completo', en: 'The full workshop', pt: 'A oficina completa' },
  badge: { es: 'Taller completo', en: 'Full workshop', pt: 'Oficina completa' },
};
export const paywallText = (k: keyof typeof P) => L(P[k]);
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

/** Opens the unlock screen. `onOwned` runs once the workshop is open (to redraw the screen behind). */
export function paywallModal(onOwned?: () => void) {
  if (fullOwned()) { toast(L(P.owned)); return; }
  const paid = WORLDS.filter((w) => w.n > FREE_WORLDS);
  const levels = paid.reduce((a, w) => a + metaOfWorld(w.n).length, 0);
  let close = () => {};
  const done = () => { close(); toast(`🎉 ${L(P.thanks)}`, 4000); onOwned?.(); };
  const price = h('span', { class: 'pw-price' }, '…');
  void loadPrice().then((p) => { price.textContent = p; });
  const busy = (b: boolean) => box.querySelectorAll<HTMLButtonElement>('.pw-actions .btn').forEach((x) => (x.disabled = b));
  const buyBtn = h('button', { class: 'btn primary pw-buy', onclick: async () => {
    if (!(await adultGate())) return;
    busy(true);
    const r = await buy();
    busy(false);
    if (r === 'ok') done();
    else if (r === 'pending') toast(L(P.pending), 5000);
    else if (r === 'error') toast(L(P.fail), 4000);
  } }, uic('key'), h('span', {}, L(P.buy)), price);
  const restoreBtn = h('button', { class: 'btn small ghost pw-restore', onclick: async () => {
    busy(true);
    const ok = await restore();
    busy(false);
    if (ok) done(); else toast(L(P.none), 4000);
  } }, uic('restore'), L(P.restore));
  const line = (ic: Parameters<typeof uic>[0], text: string) => h('li', {}, uic(ic), h('span', {}, text));
  const box = h('div', { class: 'panel paywall' },
    h('div', { class: 'pw-art', style: { backgroundImage: `url(${TALLER_URL})` } }),
    h('div', { class: 'pw-body' },
      h('h3', { class: 'with-uic' }, uic('toolbox'), L(P.title)),
      h('p', { class: 'pw-sub' }, L(P.sub)),
      h('ul', { class: 'pw-list' },
        line('map', fill(L(P.worlds), { w: paid.length, l: levels })),
        line('book', L(P.story)),
        line('rocket', L(P.parts)),
        line('star', L(P.once))),
      h('p', { class: 'pw-family' }, L(P.family)),
      h('div', { class: 'pw-actions' }, buyBtn, restoreBtn),
      h('p', { class: 'pw-kids' }, `🙋 ${L(P.kids)}`)));
  close = modal(box);
}
