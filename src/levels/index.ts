import type { LStr, LevelData } from '../core/types';
import { WORLD8_LEVELS } from './world8';
import { WORLD9_LEVELS } from './world9';
import { WORLD10_LEVELS } from './world10';
import { PLUS_LEVELS } from './plus';
import { BASE_LEVELS } from './base';
import { ORDER } from './order';

export interface World {
  n: number;
  name: LStr;
  topic: LStr;
  color: string;
  emoji: string;
  /** challenge worlds are aimed at experts and adults */
  challenge?: boolean;
  /** background theme index (see render/renderer THEMES) */
  theme: number;
}

export const WORLDS: World[] = [
  { n: 1, name: { es: 'El Patio', en: 'The Backyard' }, topic: { es: 'Gravedad, rampas y rozamiento', en: 'Gravity, ramps and friction' }, color: '#7bc96f', emoji: '🌳', theme: 0 },
  { n: 2, name: { es: 'La Juguetería', en: 'The Toy Shop' }, topic: { es: 'Rebotes y energía', en: 'Bounces and energy' }, color: '#b48ad8', emoji: '🧸', theme: 1 },
  { n: 3, name: { es: 'El Taller del Viento', en: 'The Wind Workshop' }, topic: { es: 'Aire, imanes y fuerzas', en: 'Air, magnets and forces' }, color: '#4fb3bf', emoji: '🌬️', theme: 2 },
  { n: 4, name: { es: 'La Fábrica', en: 'The Factory' }, topic: { es: 'Palancas y reacciones en cadena', en: 'Levers and chain reactions' }, color: '#e08e45', emoji: '⚙️', theme: 3 },
  { n: 5, name: { es: 'La Feria', en: 'The Fair' }, topic: { es: 'Cuerdas, poleas, péndulos y cohetes', en: 'Ropes, pulleys, pendulums and rockets' }, color: '#d1495b', emoji: '🎡', theme: 5 },
  { n: 6, name: { es: 'El Faro', en: 'The Lighthouse' }, topic: { es: 'Agua, engranajes, polos y luz', en: 'Water, gears, poles and light' }, color: '#1d7a8c', emoji: '🗼', theme: 6 },
  { n: 7, name: { es: 'El Laboratorio', en: 'The Lab' }, topic: { es: 'Otros planetas y inventos combinados', en: 'Other planets and combined inventions' }, color: '#3d4a8f', emoji: '🧪', theme: 4, challenge: true },
  { n: 8, name: { es: 'La Mina de Cristal', en: 'The Crystal Mine' }, topic: { es: 'Energía en cadena: inventos largos', en: 'Chained energy: long inventions' }, color: '#6a4c93', emoji: '💎', theme: 7, challenge: true },
  { n: 9, name: { es: 'El Observatorio', en: 'The Observatory' }, topic: { es: 'Luz, imanes y el espacio', en: 'Light, magnets and space' }, color: '#14213d', emoji: '🔭', theme: 8, challenge: true },
  { n: 10, name: { es: 'La Torre del Reloj', en: 'The Clock Tower' }, topic: { es: 'El invento final: todo junto', en: 'The final invention: everything together' }, color: '#9c6644', emoji: '🕰️', theme: 9, challenge: true },
];


/**
 * Every world's levels in play order. Each world lists its levels in
 * src/levels/order.ts (ORDER); levels not listed there go last.
 */
const ALL: LevelData[] = [...BASE_LEVELS, ...WORLD8_LEVELS, ...WORLD9_LEVELS, ...WORLD10_LEVELS, ...PLUS_LEVELS];
const rank = (l: LevelData) => { const o = ORDER[l.world] ?? []; const i = o.indexOf(l.id); return i < 0 ? 100 + Number(l.id.split('-')[1]) : i; };
export const LEVELS: LevelData[] = [...ALL].sort((a, b) => a.world - b.world || rank(a) - rank(b));

export const levelById = (id: string) => LEVELS.find((l) => l.id === id);
export const levelsOfWorld = (w: number) => LEVELS.filter((l) => l.world === w);
