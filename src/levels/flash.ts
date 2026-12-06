// "Relámpago" levels: quick one-part puzzles between the long levels (data: ./flash.gen.ts,
// made and checked by scripts/gen-flash.ts). Each is an earlier level of the same world, mirrored,
// with all of its machine in place except one part.
import type { LStr, LevelData, PartType } from '../core/types';
import { FLASH_ROWS } from './flash.gen';
import { levelById } from './index';

const T = {
  title: (s: LStr): LStr => ({ es: `Relámpago: ${s.es}`, en: `Lightning: ${s.en}`, pt: `Relâmpago: ${s.pt ?? s.es}`, fr: `Éclair : ${s.fr ?? s.es}`, it: `Lampo: ${s.it ?? s.es}` }),
  intro: { es: '¡Nivel relámpago, {n}! El invento ya está casi listo: falta una sola pieza. ¿Dónde va?', en: 'Lightning level, {n}! The invention is almost ready: just one part is missing. Where does it go?', pt: 'Fase relâmpago, {n}! A invenção está quase pronta: falta uma peça só. Onde ela vai?', fr: 'Niveau éclair, {n} ! L’invention est presque prête : il ne manque qu’une seule pièce. Où va-t-elle ?', it: 'Livello lampo, {n}! L’invenzione è quasi pronta: manca un solo pezzo. Dove va?' },
  hint: { es: 'Mirá dónde se corta el camino del invento: ahí va la pieza que falta.', en: 'Look where the invention’s path breaks off: that’s where the missing part goes.', pt: 'Veja onde o caminho da invenção se interrompe: é ali que vai a peça que falta.', fr: 'Regarde où le chemin de l’invention s’interrompt : c’est là que va la pièce qui manque.', it: 'Guarda dove si interrompe il percorso dell’invenzione: è lì che va il pezzo mancante.' },
};

export const FLASH_LEVELS: LevelData[] = FLASH_ROWS.map((r) => {
  const src = levelById(r.src)!;
  return {
    id: r.id, world: r.world, title: T.title(src.title), intro: T.intro, goals: src.goals,
    parts: r.parts, inventory: r.inventory as Partial<Record<PartType, number>>, hint: T.hint, concept: src.concept,
    solution: r.solution, gravity: src.gravity, air: src.air,
  };
});
export const flashById = (id: string) => FLASH_LEVELS.find((l) => l.id === id);
