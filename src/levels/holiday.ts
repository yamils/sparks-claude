// The holiday season's three levels (src/season.ts: December 1 to January 6), on the worlds screen
// while it lasts. Each one is an earlier level, mirrored and dressed up (data: ./holiday.gen.ts,
// made and checked by scripts/gen-holiday.ts): gifts to deliver, the tree's lights, a sled run.
import type { LStr, LevelData, PartType } from '../core/types';
import { HOLIDAY_ROWS } from './holiday.gen';
import { levelById } from './index';

const TEXT: Record<string, { title: LStr; intro: LStr; hint: LStr }> = {
  x1: {
    title: { es: 'Regalos a tiempo', en: 'Presents on time', pt: 'Presentes na hora', fr: 'Cadeaux à l’heure', it: 'Regali in tempo' },
    intro: {
      es: '¡Se viene la Nochebuena, {n}! El regalo tiene que deslizarse hasta su lugar y la pelota, quedarse quieta arriba del estante. ¿Lo armamos?',
      en: 'Christmas Eve is coming, {n}! The present has to slide to its spot and the ball has to stay still on top of the shelf. Shall we build it?',
      pt: 'A véspera de Natal está chegando, {n}! O presente tem que deslizar até o seu lugar e a bola tem que ficar parada em cima da prateleira. Vamos montar?',
      fr: 'Le réveillon arrive, {n} ! Le cadeau doit glisser jusqu’à sa place et la balle doit rester immobile sur l’étagère. On le construit ?',
      it: 'Arriva la vigilia di Natale, {n}! Il regalo deve scivolare fino al suo posto e la palla deve restare ferma sopra la mensola. Lo costruiamo?',
    },
    hint: {
      es: 'Mirá por dónde baja el regalo y poné las piezas para que siga hasta la zona de la estrella.',
      en: 'Watch where the present goes down and place the parts so it carries on to the star zone.',
      pt: 'Veja por onde o presente desce e coloque as peças para ele seguir até a zona da estrela.',
      fr: 'Regarde par où descend le cadeau et place les pièces pour qu’il continue jusqu’à la zone de l’étoile.',
      it: 'Guarda da dove scende il regalo e metti i pezzi perché arrivi fino alla zona della stella.',
    },
  },
  x2: {
    title: { es: 'Las luces del arbolito', en: 'The tree lights', pt: 'As luzes da arvorezinha', fr: 'Les lumières du sapin', it: 'Le luci dell’alberello' },
    intro: {
      es: '¡El arbolito está a oscuras, {n}! Hay que prender la luz: ¿qué puede apretar el botón?',
      en: 'The little tree is dark, {n}! We need to turn on the light: what can press the button?',
      pt: 'A arvorezinha está no escuro, {n}! Precisamos acender a luz: o que pode apertar o botão?',
      fr: 'Le petit sapin est dans le noir, {n} ! Il faut allumer la lumière : qu’est-ce qui peut appuyer sur le bouton ?',
      it: 'L’alberello è al buio, {n}! Bisogna accendere la luce: cosa può premere il pulsante?',
    },
    hint: {
      es: 'Algo pesado tiene que llegar hasta el botón. Probá cuál de las piezas lo logra.',
      en: 'Something heavy has to reach the button. Try which of the parts makes it.',
      pt: 'Algo pesado tem que chegar até o botão. Teste qual das peças consegue.',
      fr: 'Quelque chose de lourd doit arriver jusqu’au bouton. Essaie quelle pièce y arrive.',
      it: 'Qualcosa di pesante deve arrivare fino al pulsante. Prova quale pezzo ci riesce.',
    },
  },
  x3: {
    title: { es: 'La bajada en trineo', en: 'The sled run', pt: 'A descida de trenó', fr: 'La descente en luge', it: 'La discesa in slitta' },
    intro: {
      es: '¡A deslizarse, {n}! La pelota baja como en trineo: armá la pista para que llegue a tocar la campana.',
      en: 'Time to slide, {n}! The ball goes down like a sled: build the run so it reaches the bell.',
      pt: 'Hora de deslizar, {n}! A bola desce como num trenó: monte a pista para ela chegar ao sino.',
      fr: 'On glisse, {n} ! La balle descend comme une luge : construis la piste pour qu’elle aille sonner la cloche.',
      it: 'Si scivola, {n}! La palla scende come una slitta: costruisci la pista perché arrivi a suonare la campana.',
    },
    hint: {
      es: 'Usá las tablas como rampas: cada una cambia el camino de la pelota hacia la campana.',
      en: 'Use the planks as ramps: each one changes the ball’s path toward the bell.',
      pt: 'Use as tábuas como rampas: cada uma muda o caminho da bola até o sino.',
      fr: 'Utilise les planches comme des rampes : chacune change le chemin de la balle vers la cloche.',
      it: 'Usa le assi come rampe: ognuna cambia la strada della palla verso la campana.',
    },
  },
};

export const HOLIDAY_LEVELS: LevelData[] = HOLIDAY_ROWS.map((r) => {
  const src = levelById(r.src)!;
  const t = TEXT[r.id];
  return {
    id: r.id, world: src.world, title: t.title, intro: t.intro, hint: t.hint, goals: src.goals,
    parts: r.parts, inventory: r.inventory as Partial<Record<PartType, number>>, concept: src.concept,
    solution: r.solution, gravity: src.gravity, air: src.air,
  };
});
export const holidayById = (id: string) => HOLIDAY_LEVELS.find((l) => l.id === id);
