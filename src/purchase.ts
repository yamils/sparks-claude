/**
 * "El taller completo": one optional, one-time purchase (USD 3.99 on Google Play) that opens the
 * worlds after the first FREE_WORLDS. No subscription, no ads, no in-game currency for money.
 *
 * - Only in the Android app: the web version (the test site) stays fully open.
 * - Google Play Billing does the payment; the game only learns "owned" or "not owned" and keeps
 *   that flag on this device (shared by every player profile). Nothing is sent anywhere by us.
 * - Buying is for grown-ups: the UI asks the parental gate first (src/ui/paywall.ts).
 * - "Restore" asks Google Play again (a new phone, a reinstall, cleared data).
 *
 * Tests can turn the paywall on in a browser with localStorage 'taller.paywall' = '1'; there a
 * purchase succeeds at once (no store), so the e2e suite can walk the whole flow.
 */
import { isNative } from './native';

export const PRODUCT_ID = 'taller_completo';
export const FREE_WORLDS = 3;
export const FALLBACK_PRICE = 'US$ 3,99';

const OWNED_KEY = 'taller.full.v1';
const TEST_KEY = 'taller.paywall';

const testMode = () => { try { return localStorage.getItem(TEST_KEY) === '1'; } catch { return false; } };

/** whether this build sells the full workshop at all */
export const paywallOn = () => isNative() || testMode();

export function fullOwned(): boolean {
  try { return localStorage.getItem(OWNED_KEY) === '1'; } catch { return false; }
}
function setOwned(v: boolean) {
  try { if (v) localStorage.setItem(OWNED_KEY, '1'); else localStorage.removeItem(OWNED_KEY); } catch { /* ignore */ }
  for (const f of listeners) f();
}
const listeners = new Set<() => void>();
export const onOwnedChange = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };

/** a world that needs the full workshop on this device */
export const worldPaid = (w: number) => w > FREE_WORLDS && paywallOn() && !fullOwned();

async function plugin() {
  const m = await import('@capgo/native-purchases');
  return { NP: m.NativePurchases, TYPE: m.PURCHASE_TYPE };
}

let price = '';
/** the store's price in the player's currency (falls back to the US price) */
export async function loadPrice(): Promise<string> {
  if (price) return price;
  if (!isNative()) return FALLBACK_PRICE;
  try {
    const { NP, TYPE } = await plugin();
    const { products } = await NP.getProducts({ productIdentifiers: [PRODUCT_ID], productType: TYPE.INAPP });
    price = products[0]?.priceString || '';
  } catch { /* offline or no billing: keep the fallback */ }
  return price || FALLBACK_PRICE;
}

export type BuyResult = 'ok' | 'pending' | 'cancel' | 'error';

/** Google Play's state for a one-time purchase: "1" bought, "2" pending (e.g. paying cash later) */
const bought = (t: { productIdentifier: string; purchaseState?: string }) => t.productIdentifier === PRODUCT_ID && (t.purchaseState === undefined || t.purchaseState === '1');
const pending = (t: { productIdentifier: string; purchaseState?: string }) => t.productIdentifier === PRODUCT_ID && t.purchaseState === '2';

export async function buy(): Promise<BuyResult> {
  if (!isNative()) { if (testMode()) { setOwned(true); return 'ok'; } return 'error'; }
  try {
    const { NP, TYPE } = await plugin();
    const t = await NP.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: TYPE.INAPP, quantity: 1, autoAcknowledgePurchases: true });
    if (pending(t)) return 'pending';
    if (bought(t)) { setOwned(true); return 'ok'; }
    return 'error';
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (/cancel/i.test(msg)) return 'cancel';
    // bought before (another device, a reinstall): Play says "already owned"
    if (/already.?owned|ITEM_ALREADY_OWNED/i.test(msg) && (await restore())) return 'ok';
    return 'error';
  }
}

/** asks Google Play for this account's purchases; true if the full workshop is there */
export async function restore(): Promise<boolean> {
  if (!isNative()) return fullOwned();
  try {
    const { NP, TYPE } = await plugin();
    try { await NP.restorePurchases(); } catch { /* not needed on every Play version */ }
    const { purchases } = await NP.getPurchases({ productType: TYPE.INAPP });
    if (purchases.some(bought)) { setOwned(true); return true; }
  } catch { /* offline: keep what we knew */ }
  return fullOwned();
}

/** at start-up in the app: quietly pick up a purchase made elsewhere or finished while away */
export function syncPurchases() {
  if (isNative() && !fullOwned()) void restore();
}
