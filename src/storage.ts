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
}

const KEY = 'chispa.save.v1';

function defaults(): SaveData {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'es';
  return { v: 1, lang: nav.startsWith('en') ? 'en' : 'es', sound: true, music: true, stars: {}, custom: [], drafts: {} };
}

let data: SaveData = defaults();

export function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = { ...defaults(), ...JSON.parse(raw) };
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

export function resetProgress() {
  data.stars = {};
  data.drafts = {};
  save();
}
