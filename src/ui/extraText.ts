import { L } from '../i18n';
import type { LStr } from '../core/types';

// Texts of the weekly challenge, the level creator card, shared-level links and sharing a win.
// Kept apart from src/i18n.ts so they ship already in the three languages.

const X = {
  chainCheer: { es: '¡Reacción en cadena de {n} piezas!', en: 'A {n}-part chain reaction!', pt: 'Reação em cadeia de {n} peças!' },
  skipLine: { es: 'Si te trabaste, el nivel siguiente ya está abierto: podés volver a este después.', en: 'Stuck? The next level is open: you can come back to this one later.', pt: 'Travou? A próxima fase já está aberta: dá para voltar a esta depois.' },
  hostFreeDone: { es: '¡Terminaste los mundos gratis{n,}! Lo que sigue está en el taller completo del Abuelo Yamil.', en: 'You finished the free worlds{n,}! What comes next is in Grandpa Yamil’s full workshop.', pt: 'Você terminou os mundos grátis{n,}! O que vem depois está na oficina completa do Vovô Yamil.' },
  fullHeroTitle: { es: '¡Hay más taller!', en: 'There’s more workshop!', pt: 'Tem mais oficina!' },
  fullHeroSub: { es: 'Siete mundos más esperan en la caja del Abuelo Yamil', en: 'Seven more worlds wait in Grandpa Yamil’s toolbox', pt: 'Mais sete mundos esperam na caixa do Vovô Yamil' },
  weeklyTitle: { es: 'Desafío de la semana', en: 'Challenge of the week', pt: 'Desafio da semana' },
  weeklyLocked: { es: 'Ganá tu primer invento para destrabarlo', en: 'Win your first invention to unlock it', pt: 'Vença sua primeira invenção para liberar' },
  weeklyBonus: { es: '+{n} ⭐ de premio', en: '+{n} ⭐ bonus', pt: '+{n} ⭐ de prêmio' },
  weeklyDone: { es: '¡Hecho! El lunes llega otro', en: 'Done! A new one comes on Monday', pt: 'Feito! Na segunda chega outro' },
  weeklyWon: { es: '¡Desafío de la semana superado! +{n} ⭐', en: 'Challenge of the week beaten! +{n} ⭐', pt: 'Desafio da semana superado! +{n} ⭐' },
  creatorTitle: { es: 'Creá tus niveles', en: 'Make your own levels', pt: 'Crie suas fases' },
  creatorName: { es: 'El taller de inventos', en: 'The invention lab', pt: 'O ateliê de invenções' },
  creatorTopic: { es: 'Armá un desafío y pasáselo a otros con un código', en: 'Build a puzzle and pass it on with a code', pt: 'Monte um desafio e passe para outros com um código' },
  sharedTitle: { es: '¡Te mandaron un nivel!', en: 'Someone sent you a level!', pt: 'Mandaram uma fase para você!' },
  sharedAsk: { es: '«{name}». ¿Lo guardamos en tus niveles y lo jugás?', en: '“{name}”. Save it to your levels and play it?', pt: '“{name}”. Vamos guardar nas suas fases e jogar?' },
  sharedPlay: { es: 'Guardar y jugar', en: 'Save and play', pt: 'Guardar e jogar' },
  sharedBad: { es: 'Ese enlace no trae un nivel que funcione.', en: 'That link doesn’t hold a working level.', pt: 'Esse link não traz uma fase que funcione.' },
  shareLink: { es: 'Compartir enlace', en: 'Share link', pt: 'Compartilhar link' },
  copyCode: { es: 'Copiar código', en: 'Copy code', pt: 'Copiar código' },
  shareLevelText: { es: '¿Te animás a resolver mi nivel «{name}» en El Taller de Yamil?', en: 'Can you solve my level “{name}” in Yamil’s Workshop?', pt: 'Topa resolver minha fase “{name}” n’A Oficina do Yamil?' },
  shareWin: { es: 'Compartir', en: 'Share', pt: 'Compartilhar' },
  shareWinText: { es: '¡Resolví «{level}» en El Taller de Yamil! 🧪⚡', en: 'I solved “{level}” in Yamil’s Workshop! 🧪⚡', pt: 'Resolvi “{level}” n’A Oficina do Yamil! 🧪⚡' },
  shareWinTextStars: { es: '¡Resolví «{level}» con {stars} ⭐ en El Taller de Yamil! 🧪⚡', en: 'I solved “{level}” with {stars} ⭐ in Yamil’s Workshop! 🧪⚡', pt: 'Resolvi “{level}” com {stars} ⭐ n’A Oficina do Yamil! 🧪⚡' },
  shareSaved: { es: 'Listo: guardamos la imagen para que la compartas.', en: 'Done: the picture was saved so you can share it.', pt: 'Pronto: a imagem foi salva para você compartilhar.' },
  shareCopied: { es: 'Copiamos el texto y el enlace. ¡Pegalo donde quieras!', en: 'Text and link copied. Paste them anywhere!', pt: 'Texto e link copiados. Cole onde quiser!' },
} satisfies Record<string, LStr>;

export type XKey = keyof typeof X;
export const X_TEXTS: Record<XKey, LStr> = X;
export const tx = (k: XKey, vars: Record<string, string | number> = {}) =>
  L(X[k]).replace(/\{(\w+)\}/g, (_, v) => (v in vars ? String(vars[v]) : `{${v}}`));
