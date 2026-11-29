import type { CustomLevel, Lang } from './core/types';

/**
 * All data stays on the device (localStorage). No accounts, no analytics,
 * no network: important for a children's product (COPPA / GDPR-K).
 */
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
}

export type PlayMode = 'explorer' | 'expert';
export interface Profile { name: string; mode: PlayMode; onboarded: boolean }

const KEY = 'chispa.save.v1';

function defaults(): SaveData {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'es';
  return { v: 1, lang: nav.startsWith('en') ? 'en' : 'es', sound: true, music: true, stars: {}, custom: [], drafts: {}, tries: {}, elegant: {}, profile: { name: '', mode: 'explorer', onboarded: false } };
}

let data: SaveData = defaults();

export function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = defaults();
      const loaded = JSON.parse(raw);
      data = { ...d, ...loaded, profile: { ...d.profile, ...(loaded.profile ?? {}) } };
    }
  } catch { /* private mode or blocked storage: play without saving */ }
  return data;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ }
}

export const store = () => data;

export function setStars(id: string, stars: number) {
  if ((data.stars[id] ?? 0) < stars) { data.stars[id] = stars; save(); }
}

export const isExpert = () => data.profile.mode === 'expert';
export const playerName = () => data.profile.name.trim();

export function resetProgress() {
  data.stars = {};
  data.drafts = {};
  data.tries = {};
  data.elegant = {};
  save();
}
