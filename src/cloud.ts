/**
 * Optional cloud save with Google Play Games (Android app only).
 *
 * - Off by default. A grown-up turns it on from "Copia de seguridad" (behind the parental gate):
 *   the game is for children too, so Google's rules allow signing in only as an optional feature
 *   that the child never reaches by itself.
 * - What goes up is exactly the in-game backup (src/storage.ts exportBackup): every player's
 *   progress on this device, in ONE snapshot of the grown-up's Play Games account. Nothing else.
 * - Once on, progress is saved a little after each change (and again on leaving the app).
 * - The native side is android/app/src/main/java/com/tallerdeyamil/app/PlayGamesPlugin.java;
 *   without a Play Games project id in the build it reports "not available".
 */
import { registerPlugin } from '@capacitor/core';
import { isNative } from './native';
import { exportBackup, readBackup, type ParsedBackup } from './storage';

interface PlayGamesPlugin {
  available(): Promise<{ available: boolean }>;
  signIn(): Promise<{ signedIn: boolean }>;
  save(o: { name: string; data: string; description: string }): Promise<void>;
  load(o: { name: string }): Promise<{ data: string }>;
}
const PlayGames = registerPlugin<PlayGamesPlugin>('PlayGames');

const SNAPSHOT = 'taller-de-yamil';
const ON_KEY = 'taller.cloud.v1';
const LAST_KEY = 'taller.cloud.last';

export const cloudOn = () => { try { return localStorage.getItem(ON_KEY) === '1'; } catch { return false; } };
export const lastCloudSave = () => { try { return Number(localStorage.getItem(LAST_KEY) ?? 0); } catch { return 0; } };
function setOn(v: boolean) { try { if (v) localStorage.setItem(ON_KEY, '1'); else localStorage.removeItem(ON_KEY); } catch { /* ignore */ } }

let availability: Promise<boolean> | null = null;
/** true when this build can talk to Google Play Games at all */
export function cloudAvailable(): Promise<boolean> {
  if (!isNative()) return Promise.resolve(false);
  availability ??= PlayGames.available().then((r) => !!r.available, () => false);
  return availability;
}

async function signedIn(): Promise<boolean> {
  try { return (await PlayGames.signIn()).signedIn; } catch { return false; }
}

/** Saves every player's progress to the grown-up's Play Games account. */
export async function cloudSaveNow(): Promise<boolean> {
  if (!(await cloudAvailable()) || !(await signedIn())) return false;
  // exportBackup() saves first: that save must not schedule another cloud save
  quiet = true;
  const b = exportBackup();
  quiet = false;
  const stars = b.players.reduce((a, p) => a + Object.values(((p.save as any)?.stars ?? {}) as Record<string, number>).reduce((x, y) => x + (Number(y) || 0), 0), 0);
  try {
    await PlayGames.save({ name: SNAPSHOT, data: JSON.stringify(b), description: `${b.players.length} · ⭐ ${stars}` });
    try { localStorage.setItem(LAST_KEY, String(Date.now())); } catch { /* ignore */ }
    return true;
  } catch { return false; }
}

/** Turns cloud save on (signing in) and saves right away. */
export async function enableCloud(): Promise<boolean> {
  const ok = await cloudSaveNow();
  if (ok) { setOn(true); void initCloud(); }
  return ok;
}
export function disableCloud() { setOn(false); }

/** Reads the copy saved in Play Games (null: none, or it could not be read). */
export async function cloudLoad(): Promise<ParsedBackup | null> {
  if (!(await cloudAvailable()) || !(await signedIn())) return null;
  try {
    const { data } = await PlayGames.load({ name: SNAPSHOT });
    if (!data) return null;
    const r = readBackup(data);
    return r.ok ? r.backup : null;
  } catch { return null; }
}

/** While cloud save is on: save a little after the last change, and when leaving the app. */
let timer = 0;
let quiet = false;
export function cloudAfterSave() {
  if (quiet || !cloudOn()) return;
  clearTimeout(timer);
  timer = window.setTimeout(() => void cloudSaveNow(), 20000);
}
let listening = false;
export async function initCloud() {
  if (!isNative() || !cloudOn() || listening) return;
  listening = true;
  try {
    const { App } = await import('@capacitor/app');
    await App.addListener('pause', () => { clearTimeout(timer); void cloudSaveNow(); });
  } catch { /* the app plugin is always there in the Android build */ }
}
