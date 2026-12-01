import type { LStr } from '../core/types';

// The worlds (no level data here: the menus import this without loading every level).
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
  { n: 1, name: { es: 'El Patio', en: 'The Backyard', pt: 'O Quintal' }, topic: { es: 'Gravedad, rampas y rozamiento', en: 'Gravity, ramps and friction', pt: 'Gravidade, rampas e atrito' }, color: '#7bc96f', emoji: '🌳', theme: 0 },
  { n: 2, name: { es: 'La Juguetería', en: 'The Toy Shop', pt: 'A Loja de Brinquedos' }, topic: { es: 'Rebotes y energía', en: 'Bounces and energy', pt: 'Quiques e energia' }, color: '#b48ad8', emoji: '🧸', theme: 1 },
  { n: 3, name: { es: 'El Taller del Viento', en: 'The Wind Workshop', pt: 'A Oficina do Vento' }, topic: { es: 'Aire, imanes y fuerzas', en: 'Air, magnets and forces', pt: 'Ar, ímãs e forças' }, color: '#4fb3bf', emoji: '🌬️', theme: 2 },
  { n: 4, name: { es: 'La Fábrica', en: 'The Factory', pt: 'A Fábrica' }, topic: { es: 'Palancas y reacciones en cadena', en: 'Levers and chain reactions', pt: 'Alavancas e reações em cadeia' }, color: '#e08e45', emoji: '⚙️', theme: 3 },
  { n: 5, name: { es: 'La Feria', en: 'The Fair', pt: 'O Parque de Diversões' }, topic: { es: 'Cuerdas, poleas, péndulos y cohetes', en: 'Ropes, pulleys, pendulums and rockets', pt: 'Cordas, polias, pêndulos e foguetes' }, color: '#d1495b', emoji: '🎡', theme: 5 },
  { n: 6, name: { es: 'El Faro', en: 'The Lighthouse', pt: 'O Farol' }, topic: { es: 'Agua, engranajes, polos y luz', en: 'Water, gears, poles and light', pt: 'Água, engrenagens, polos e luz' }, color: '#1d7a8c', emoji: '🗼', theme: 6 },
  { n: 7, name: { es: 'El Laboratorio', en: 'The Lab', pt: 'O Laboratório' }, topic: { es: 'Otros planetas y inventos combinados', en: 'Other planets and combined inventions', pt: 'Outros planetas e invenções combinadas' }, color: '#3d4a8f', emoji: '🧪', theme: 4, challenge: true },
  { n: 8, name: { es: 'La Mina de Cristal', en: 'The Crystal Mine', pt: 'A Mina de Cristal' }, topic: { es: 'Energía en cadena: inventos largos', en: 'Chained energy: long inventions', pt: 'Energia em cadeia: invenções longas' }, color: '#6a4c93', emoji: '💎', theme: 7, challenge: true },
  { n: 9, name: { es: 'El Observatorio', en: 'The Observatory', pt: 'O Observatório' }, topic: { es: 'Luz, imanes y el espacio', en: 'Light, magnets and space', pt: 'Luz, ímãs e o espaço' }, color: '#14213d', emoji: '🔭', theme: 8, challenge: true },
  { n: 10, name: { es: 'La Torre del Reloj', en: 'The Clock Tower', pt: 'A Torre do Relógio' }, topic: { es: 'El invento final: todo junto', en: 'The final invention: everything together', pt: 'A invenção final: tudo junto' }, color: '#9c6644', emoji: '🕰️', theme: 9, challenge: true },
];
