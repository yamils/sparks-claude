import type { CustomLevel, Lang } from './core/types';

/**
 * All data stays on the device (localStorage). No accounts, no analytics,
 * no network: important for a children's product (COPPA / GDPR-K).
 */
/**
 * Bump this whenever a release changes EXISTING levels in a big way (new mechanics in old
 * levels, reordering, rebalancing). Players with progress are then offered a fresh start
 * (keeping their name, settings and shop items) so they can enjoy everything from the beginning.
 */
export const CONTENT_VERSION = 2;

export interface SaveData {
  v: 1;
  lang: Lang;
  sound: boolean;
  music: boolean;
  /** levelId -> best stars (1..3) */
  stars: Record<string, number>;
  custom: CustomLevel[];
  /** in-progress player placements per level */
  drafts: Record<string, unknown>;
  /** the player (stays on this device) */
  profile: Profile;
  /** levelId -> number of attempts (runs) until first win; used to adapt help */
  tries: Record<string, number>;
  /** levels solved with no more parts than the reference solution */
  elegant: Record<string, boolean>;
  /** achievement id -> unlock time */
  achievements: Record<string, number>;
  /** notebook items already opened (to show "new!" badges): 'x:<level>' or 'a:<achievement>' */
  seen: Record<string, boolean>;
  /** home experiments the family marked as done */
  tried: Record<string, boolean>;
  /** counters for achievements (max per run or totals) */
  stats: Record<string, number>;
  /** Chispa's look, unlocked as rewards */
  look: { color: string; hat: string };
  /** star shop: items bought, stars spent, chosen object variants (part type -> skin id) */
  owned: Record<string, boolean>;
  spent: number;
  skins: Record<string, string>;
  /** content version this player has seen (see CONTENT_VERSION) */
  contentV?: number;
  /** version of the default preferences (3 = sound and music on, Chispa's voice off) */
  prefsV?: number;
  /** how parts are manipulated on the board */
  controls: 'menu' | 'gestures';
  /** the guided tutorial has been completed (required before world 1) */
  tutorialDone: boolean;
  /** Chispa reads texts out loud */
  voice: boolean;
  /** short vibrations when building (Android) */
  vibrate: boolean;
  /** story scenes already shown */
  scenes: Record<string, boolean>;
  /** accessibility: colour-blind friendly cues, larger buttons, calmer motion */
  a11y: { colorblind: boolean; big: boolean; calm: boolean };
}

export type PlayMode = 'explorer' | 'expert';
export interface Profile { name: string; mode: PlayMode; onboarded: boolean; /** 'o' = inventor, 'a' = inventora */ g: 'o' | 'a' }

/** legacy single-player save (migrated to player "p1") */
const LEGACY_KEY = 'chispa.save.v1';
const PLAYERS_KEY = 'chispa.players.v1';
const keyOf = (id: string) => `chispa.save.v1:${id}`;

function defaults(): SaveData {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'es';
  return { v: 1, lang: nav.startsWith('en') ? 'en' : 'es', sound: true, music: true, prefsV: 3, contentV: CONTENT_VERSION, stars: {}, custom: [], drafts: {}, tries: {}, elegant: {}, achievements: {}, seen: {}, tried: {}, stats: {}, look: { color: 'orange', hat: 'none' }, owned: {}, spent: 0, skins: {}, controls: 'menu', tutorialDone: false, voice: false, vibrate: true, scenes: {}, a11y: { colorblind: false, big: false, calm: false }, profile: { name: '', mode: 'explorer', onboarded: false, g: 'o' } };
}

let data: SaveData = defaults();
let index: { current: string; ids: string[] } = { current: 'p1', ids: ['p1'] };

function parse(raw: string | null): SaveData {
  const d = defaults();
  if (!raw) return d;
  const loaded = JSON.parse(raw);
  const out: SaveData = { ...d, ...loaded, profile: { ...d.profile, ...(loaded.profile ?? {}) }, look: { ...d.look, ...(loaded.look ?? {}) }, a11y: { ...d.a11y, ...(loaded.a11y ?? {}) } };
  // the fast-track mode is paused while it gets calibrated: everyone plays the guided path
  out.profile.mode = 'explorer';
  // players from before the tutorial existed who already won levels don't have to redo it
  if (!loaded.tutorialDone && Object.keys(out.stars).length) out.tutorialDone = true;
  // saves from before content versions existed were made with version 1
  if (loaded.contentV === undefined) out.contentV = 1;
  // vibration came later: on unless the player turned it off
  if (typeof out.vibrate !== 'boolean') out.vibrate = true;
  // sound and music start on; Chispa's voice starts off and is opt-in (checkbox on the game screen)
  if ((loaded.prefsV ?? 0) < 3) { out.sound = true; out.music = true; out.voice = false; out.prefsV = 3; }
  // before the star shop, looks were free rewards: whatever the player wears stays theirs
  if (!loaded.owned) out.owned = { [`color:${out.look.color}`]: true, [`hat:${out.look.hat}`]: true };
  return out;
}

export function load(): SaveData {
  try {
    const rawIndex = localStorage.getItem(PLAYERS_KEY);
    if (rawIndex) index = JSON.parse(rawIndex);
    else {
      // first run with profiles: the existing save (if any) becomes player 1
      index = { current: 'p1', ids: ['p1'] };
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) localStorage.setItem(keyOf('p1'), legacy);
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(index));
    }
    data = parse(localStorage.getItem(keyOf(index.current)));
  } catch { /* private mode or blocked storage: play without saving */ }
  return data;
}

export function save() {
  try { localStorage.setItem(keyOf(index.current), JSON.stringify(data)); } catch { /* ignore */ }
}

// ------------------------------------------------------------------ players
export interface PlayerCard { id: string; name: string; stars: number; look: SaveData['look']; current: boolean }

export function listPlayers(): PlayerCard[] {
  return index.ids.map((id) => {
    let d: SaveData;
    try { d = id === index.current ? data : parse(localStorage.getItem(keyOf(id))); } catch { d = defaults(); }
    return { id, name: d.profile.name || '', stars: Object.values(d.stars).reduce((a, b) => a + b, 0), look: d.look, current: id === index.current };
  });
}

export function switchPlayer(id: string) {
  save();
  index.current = id;
  try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(index)); data = parse(localStorage.getItem(keyOf(id))); } catch { data = defaults(); }
}

/** New player: keeps this device's language, sound and controls preferences. */
export function createPlayer() {
  save();
  const prefs = { lang: data.lang, sound: data.sound, music: data.music, controls: data.controls, voice: data.voice, vibrate: data.vibrate, a11y: { ...data.a11y } };
  let n = index.ids.length + 1;
  while (index.ids.includes(`p${n}`)) n++;
  const id = `p${n}`;
  index.ids.push(id);
  index.current = id;
  data = { ...defaults(), ...prefs };
  try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(index)); } catch { /* ignore */ }
  save();
  return id;
}

export function deletePlayer(id: string) {
  if (index.ids.length <= 1) return;
  index.ids = index.ids.filter((x) => x !== id);
  try { localStorage.removeItem(keyOf(id)); } catch { /* ignore */ }
  if (index.current === id) switchPlayer(index.ids[0]);
  try { localStorage.setItem(PLAYERS_KEY, JSON.stringify(index)); } catch { /* ignore */ }
}

export const store = () => data;

export function setStars(id: string, stars: number) {
  if ((data.stars[id] ?? 0) < stars) { data.stars[id] = stars; save(); }
}

/** fast track is paused for now (kept in code for when it is calibrated) */
export const isExpert = () => false;
export const playerName = () => data.profile.name.trim();

/** The game changed in a big way since this player last chose: offer a fresh start (only if they have progress). */
export function needsFreshStartOffer() {
  return (data.contentV ?? 1) < CONTENT_VERSION && Object.keys(data.stars).length > 0;
}
/** The player saw the offer and chose to keep going: don't ask again until the next big change. */
export function keepProgress() { data.contentV = CONTENT_VERSION; save(); }
/**
 * Start the adventure again with everything new: levels, badges, story and stars restart, but the
 * player keeps their name, settings and everything they bought in the shop (stars spent are forgiven).
 */
export function freshStart() {
  const keep = { look: data.look, owned: data.owned, skins: data.skins };
  resetProgress();
  Object.assign(data, keep, { scenes: {}, tutorialDone: false, contentV: CONTENT_VERSION });
  save();
}

export function resetProgress() {
  data.stars = {};
  data.drafts = {};
  data.tries = {};
  data.elegant = {};
  data.achievements = {};
  data.seen = {};
  data.tried = {};
  data.stats = {};
  data.look = { color: 'orange', hat: 'none' };
  data.owned = {};
  data.spent = 0;
  data.skins = {};
  save();
}
