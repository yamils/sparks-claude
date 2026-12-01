import type { LStr, LevelData } from '../core/types';

/**
 * The guided first level. It is not part of the worlds: it must be completed
 * before world 1 opens, and can be replayed from the map at any time.
 * Its geometry was measured so that the plank really has to be tilted
 * (a flat plank never wins) and a longer plank is much more forgiving.
 */
export const TUTORIAL: LevelData = {
  id: 'tutorial', world: 0,
  title: { es: 'Tutorial: tu primer invento', en: 'Tutorial: your first invention', pt: 'Tutorial: sua primeira invenção' },
  intro: { es: '', en: '', pt: '' },
  goals: [{ type: 'inBasket', target: 'ball' }],
  parts: [
    { t: 'ball', x: 220, y: 140, lock: true },
    { t: 'basket', x: 660, y: 740, lock: true },
    { t: 'wall', x: 740, y: 620, w: 240, a: 90, lock: true },
    { t: 'spark', x: 420, y: 470 },
  ],
  inventory: { plank: 1 },
  hint: { es: 'La tabla tiene que estar inclinada, debajo de la pelota, bajando hacia la canasta.', en: 'The plank has to be tilted, under the ball, sloping down toward the basket.', pt: 'A tábua precisa estar inclinada, embaixo da bola, descendo em direção à cesta.' },
  concept: {
    title: { es: 'Cómo se arma un invento', en: 'How to build an invention', pt: 'Como se monta uma invenção' },
    text: { es: 'Arrastrás piezas, las acomodás, apretás ¡Arrancar! y mirás qué pasa. Si no sale, ajustás y probás otra vez: así trabajan los inventores.', en: 'You drag parts, arrange them, press Go! and watch what happens. If it doesn’t work, you adjust and try again: that’s how inventors work.', pt: 'Você arrasta as peças, arruma tudo, aperta Começar! e vê o que acontece. Se não der certo, você ajusta e tenta de novo: é assim que os inventores trabalham.' },
    home: { es: 'Armá con un libro inclinado una rampa para una pelotita y probá distintas inclinaciones.', en: 'Make a ramp for a small ball with a tilted book and try different slopes.', pt: 'Faça uma rampa para uma bolinha com um livro inclinado e teste inclinações diferentes.' },
  },
  solution: [{ t: 'plank', x: 260, y: 500, a: 15, w: 360 }],
};

export type CoachTarget = 'toolbox' | 'board' | 'play';
export interface CoachStep {
  /** text for the floating-menu controls and for two-finger gestures */
  menu: LStr;
  gestures: LStr;
  target: CoachTarget;
}

/** Steps in order; completion is detected by the game view (see GameView.coachDone). */
export const TUTORIAL_STEPS: (CoachStep & { id: 'place' | 'rotate' | 'stretch' | 'position' | 'play' | 'watch' })[] = [
  {
    id: 'place', target: 'toolbox',
    menu: { es: 'Arrastrá la tabla desde la caja de piezas hasta el tablero.', en: 'Drag the plank from the toolbox onto the board.', pt: 'Arraste a tábua da caixa de peças até o tabuleiro.' },
    gestures: { es: 'Arrastrá la tabla desde la caja de piezas hasta el tablero.', en: 'Drag the plank from the toolbox onto the board.', pt: 'Arraste a tábua da caixa de peças até o tabuleiro.' },
  },
  {
    id: 'rotate', target: 'board',
    menu: { es: '¡Bien! Tocá la tabla y usá las flechas ↺ ↻ para inclinarla. Así la pelota va a rodar.', en: 'Nice! Tap the plank and use the ↺ ↻ arrows to tilt it. That way the ball will roll.', pt: 'Boa! Toque na tábua e use as setas ↺ ↻ para inclinar. Assim a bola vai rolar.' },
    gestures: { es: '¡Bien! Apoyá dos dedos sobre la tabla y giralos para inclinarla. Así la pelota va a rodar.', en: 'Nice! Put two fingers on the plank and twist them to tilt it. That way the ball will roll.', pt: 'Boa! Coloque dois dedos sobre a tábua e gire para inclinar. Assim a bola vai rolar.' },
  },
  {
    id: 'stretch', target: 'board',
    menu: { es: 'Las tablas se estiran: tocá ＋ para hacerla más larga.', en: 'Planks stretch: tap ＋ to make it longer.', pt: 'As tábuas esticam: toque em ＋ para deixar mais comprida.' },
    gestures: { es: 'Las tablas se estiran: separá los dos dedos (pellizco) para hacerla más larga.', en: 'Planks stretch: spread two fingers apart (pinch out) to make it longer.', pt: 'As tábuas esticam: afaste os dois dedos (pinça) para deixar mais comprida.' },
  },
  {
    id: 'position', target: 'board',
    menu: { es: 'Arrastrala para que quede debajo de la pelota, bajando hacia la canasta. Si querés sacarla, arrastrala a la caja.', en: 'Drag it under the ball, sloping down toward the basket. To remove it, drag it back to the toolbox.', pt: 'Arraste a tábua para baixo da bola, descendo em direção à cesta. Se quiser tirar, arraste de volta para a caixa.' },
    gestures: { es: 'Arrastrala con un dedo para que quede debajo de la pelota, bajando hacia la canasta. Si querés sacarla, arrastrala a la caja.', en: 'Drag it with one finger under the ball, sloping down toward the basket. To remove it, drag it back to the toolbox.', pt: 'Arraste a tábua com um dedo para baixo da bola, descendo em direção à cesta. Se quiser tirar, arraste de volta para a caixa.' },
  },
  {
    id: 'play', target: 'play',
    menu: { es: '¡Listo! Tocá ¡Arrancar! para probar tu invento.', en: 'Ready! Tap Go! to test your invention.', pt: 'Pronto! Toque em Começar! para testar sua invenção.' },
    gestures: { es: '¡Listo! Tocá ¡Arrancar! para probar tu invento.', en: 'Ready! Tap Go! to test your invention.', pt: 'Pronto! Toque em Começar! para testar sua invenção.' },
  },
  {
    id: 'watch', target: 'play',
    menu: { es: 'Mirá qué pasa… Si no entra, tocá Parar, acomodá la tabla y probá otra vez. ¡Equivocarse es parte de inventar!', en: 'Watch what happens… If it misses, tap Stop, adjust the plank and try again. Mistakes are part of inventing!', pt: 'Veja o que acontece… Se não entrar, toque em Parar, ajeite a tábua e tente de novo. Errar faz parte de inventar!' },
    gestures: { es: 'Mirá qué pasa… Si no entra, tocá Parar, acomodá la tabla y probá otra vez. ¡Equivocarse es parte de inventar!', en: 'Watch what happens… If it misses, tap Stop, adjust the plank and try again. Mistakes are part of inventing!', pt: 'Veja o que acontece… Se não entrar, toque em Parar, ajeite a tábua e tente de novo. Errar faz parte de inventar!' },
  },
];
