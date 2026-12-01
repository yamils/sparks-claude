import type { LStr } from './core/types';

// The story's pieces and scene ids (the scene texts are in ./story.ts, loaded only when a scene plays).

export interface Piece { icon: string; name: LStr }
export const PIECES: Record<number, Piece> = {
  1: { icon: '🛞', name: { es: 'la Rueda que Rueda', en: 'the Rolling Wheel', pt: 'a Roda que Rola' } },
  2: { icon: '🌀', name: { es: 'el Resorte Saltarín', en: 'the Bouncy Spring', pt: 'a Mola Saltitante' } },
  3: { icon: '🪁', name: { es: 'la Hélice del Viento', en: 'the Wind Propeller', pt: 'a Hélice do Vento' } },
  4: { icon: '⚙️', name: { es: 'el Engranaje Maestro', en: 'the Master Gear', pt: 'a Engrenagem Mestra' } },
  5: { icon: '🪢', name: { es: 'la Cuerda Dorada', en: 'the Golden Rope', pt: 'a Corda Dourada' } },
  6: { icon: '💡', name: { es: 'el Corazón de Luz', en: 'the Heart of Light', pt: 'o Coração de Luz' } },
};

/** Second arc (worlds 8–10): the three parts that make the town clock tick again. */
export const CLOCK_PIECES: Record<number, Piece> = {
  8: { icon: '💎', name: { es: 'el Cristal Cantor', en: 'the Singing Crystal', pt: 'o Cristal Cantor' } },
  9: { icon: '🔍', name: { es: 'la Lente Estelar', en: 'the Star Lens', pt: 'a Lente Estelar' } },
  10: { icon: '🔔', name: { es: 'la Campana del Tiempo', en: 'the Bell of Time', pt: 'o Sino do Tempo' } },
};

/** Scenes in reading order, for the notebook's story tab. */
export const STORY_ORDER = ['prologue', 'w1-in', 'w1-out', 'w2-in', 'w2-out', 'w3-in', 'w3-out', 'w4-in', 'w4-out', 'w5-in', 'w5-out', 'w6-in', 'w6-out', 'w7-in', 'w7-out', 'w8-in', 'w8-out', 'w9-in', 'w9-out', 'w10-in', 'w10-out'];
