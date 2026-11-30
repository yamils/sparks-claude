export type Lang = 'es' | 'en';
export interface LStr { es: string; en: string }

export type PartType =
  | 'ball' | 'steelball' | 'balloon' | 'crate' | 'domino'
  | 'plank' | 'wall' | 'seesaw' | 'trampoline' | 'cactus'
  | 'fan' | 'conveyor' | 'magnet' | 'button' | 'lamp'
  | 'basket' | 'spark'
  | 'rope' | 'pulley' | 'scissors' | 'rocket' | 'feather'
  | 'water' | 'gear' | 'motor' | 'barmagnet' | 'flashlight' | 'mirror' | 'solar'
  | 'wheel' | 'belt' | 'cord'
  | 'generator' | 'windmill' | 'switch' | 'battery' | 'cable';

/**
 * A part placed on the board. Kept deliberately compact because levels are
 * stored as data and shared as text codes.
 */
export interface Placement {
  t: PartType;
  x: number;
  y: number;
  /** rotation in degrees, clockwise */
  a?: number;
  /** length for resizable parts */
  w?: number;
  /** mirrored horizontally */
  f?: boolean;
  /** device starts switched off (fan, conveyor, magnet) */
  off?: boolean;
  /** fixed by the level designer: player can't move it */
  lock?: boolean;
  /**
   * Links (belt, cord, cable) connect two parts: (x, y) is the first end and (x2, y2) the
   * second one. Each end is resolved to the part under it when the simulation is built.
   */
  x2?: number;
  y2?: number;
  /** a cord may pass over a wheel (pulley) on its way: the point on that wheel */
  px?: number;
  py?: number;
}

export type Goal =
  | { type: 'inBasket'; target?: PartType }
  | { type: 'popBalloons' }
  | { type: 'lampOn' }
  | { type: 'dominoes' };

export interface Concept {
  title: LStr;
  text: LStr;
  /** a tiny real-world experiment families can try */
  home: LStr;
}

export interface LevelData {
  id: string;
  world: number;
  title: LStr;
  intro: LStr;
  goals: Goal[];
  parts: Placement[];
  inventory: Partial<Record<PartType, number>>;
  hint: LStr;
  concept: Concept;
  /** reference solution: placements added to make the level pass (used by tests) */
  solution?: Placement[];
  /** gravity multiplier (1 = Earth) */
  gravity?: number;
  /** air density multiplier (1 = normal, 0 = vacuum) */
  air?: number;
}

export interface CustomLevel {
  id: string;
  name: string;
  goals: Goal[];
  parts: Placement[];
  inventory: Partial<Record<PartType, number>>;
  gravity?: number;
  air?: number;
  updated: number;
}
