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
  { n: 1, name: { es: 'El Patio', en: 'The Backyard', pt: 'O Quintal', fr: 'Le Jardin', it: 'Il Cortile' }, topic: { es: 'Gravedad, rampas y rozamiento', en: 'Gravity, ramps and friction', pt: 'Gravidade, rampas e atrito', fr: 'Gravité, rampes et frottement', it: 'Gravità, rampe e attrito' }, color: '#7bc96f', emoji: '🌳', theme: 0 },
  { n: 2, name: { es: 'La Juguetería', en: 'The Toy Shop', pt: 'A Loja de Brinquedos', fr: 'Le Magasin de Jouets', it: 'Il Negozio di Giocattoli' }, topic: { es: 'Rebotes y energía', en: 'Bounces and energy', pt: 'Quiques e energia', fr: 'Rebonds et énergie', it: 'Rimbalzi ed energia' }, color: '#b48ad8', emoji: '🧸', theme: 1 },
  { n: 3, name: { es: 'El Taller del Viento', en: 'The Wind Workshop', pt: 'A Oficina do Vento', fr: 'L’Atelier du Vent', it: 'La Bottega del Vento' }, topic: { es: 'Aire, imanes y fuerzas', en: 'Air, magnets and forces', pt: 'Ar, ímãs e forças', fr: 'Air, aimants et forces', it: 'Aria, calamite e forze' }, color: '#4fb3bf', emoji: '🌬️', theme: 2 },
  { n: 4, name: { es: 'La Fábrica', en: 'The Factory', pt: 'A Fábrica', fr: 'L’Usine', it: 'La Fabbrica' }, topic: { es: 'Palancas y reacciones en cadena', en: 'Levers and chain reactions', pt: 'Alavancas e reações em cadeia', fr: 'Leviers et réactions en chaîne', it: 'Leve e reazioni a catena' }, color: '#e08e45', emoji: '⚙️', theme: 3 },
  { n: 5, name: { es: 'La Feria', en: 'The Fair', pt: 'O Parque de Diversões', fr: 'La Fête Foraine', it: 'Il Luna Park' }, topic: { es: 'Cuerdas, poleas, péndulos y cohetes', en: 'Ropes, pulleys, pendulums and rockets', pt: 'Cordas, polias, pêndulos e foguetes', fr: 'Cordes, poulies, pendules et fusées', it: 'Corde, carrucole, pendoli e razzi' }, color: '#d1495b', emoji: '🎡', theme: 5 },
  { n: 6, name: { es: 'El Faro', en: 'The Lighthouse', pt: 'O Farol', fr: 'Le Phare', it: 'Il Faro' }, topic: { es: 'Agua, engranajes, polos y luz', en: 'Water, gears, poles and light', pt: 'Água, engrenagens, polos e luz', fr: 'Eau, engrenages, pôles et lumière', it: 'Acqua, ingranaggi, poli e luce' }, color: '#1d7a8c', emoji: '🗼', theme: 6 },
  { n: 7, name: { es: 'El Laboratorio', en: 'The Lab', pt: 'O Laboratório', fr: 'Le Laboratoire', it: 'Il Laboratorio' }, topic: { es: 'Otros planetas y inventos combinados', en: 'Other planets and combined inventions', pt: 'Outros planetas e invenções combinadas', fr: 'D’autres planètes et des inventions combinées', it: 'Altri pianeti e invenzioni combinate' }, color: '#3d4a8f', emoji: '🧪', theme: 4, challenge: true },
  { n: 8, name: { es: 'La Mina de Cristal', en: 'The Crystal Mine', pt: 'A Mina de Cristal', fr: 'La Mine de Cristal', it: 'La Miniera di Cristallo' }, topic: { es: 'Energía en cadena: inventos largos', en: 'Chained energy: long inventions', pt: 'Energia em cadeia: invenções longas', fr: 'Énergie en chaîne : de longues inventions', it: 'Energia a catena: invenzioni lunghe' }, color: '#6a4c93', emoji: '💎', theme: 7, challenge: true },
  { n: 9, name: { es: 'El Observatorio', en: 'The Observatory', pt: 'O Observatório', fr: 'L’Observatoire', it: 'L’Osservatorio' }, topic: { es: 'Luz, imanes y el espacio', en: 'Light, magnets and space', pt: 'Luz, ímãs e o espaço', fr: 'Lumière, aimants et espace', it: 'Luce, calamite e spazio' }, color: '#14213d', emoji: '🔭', theme: 8, challenge: true },
  { n: 10, name: { es: 'La Torre del Reloj', en: 'The Clock Tower', pt: 'A Torre do Relógio', fr: 'La Tour de l’Horloge', it: 'La Torre dell’Orologio' }, topic: { es: 'El invento final: todo junto', en: 'The final invention: everything together', pt: 'A invenção final: tudo junto', fr: 'L’invention finale : tout ensemble', it: 'L’invenzione finale: tutto insieme' }, color: '#9c6644', emoji: '🕰️', theme: 9, challenge: true },
];
