import { L } from '../i18n';
import type { LStr } from '../core/types';

// Texts of the weekly challenge, the level creator card, shared-level links and sharing a win.
// Kept apart from src/i18n.ts so they ship already in the three languages.

const X = {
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
  shareLevelText: { es: '¿Te animás a resolver mi nivel «{name}» en El Taller de Chispa?', en: 'Can you solve my level “{name}” in Spark’s Workshop?', pt: 'Topa resolver minha fase “{name}” n’A Oficina da Faísca?' },
  shareWin: { es: 'Compartir', en: 'Share', pt: 'Compartilhar' },
  shareWinText: { es: '¡Resolví «{level}» en El Taller de Chispa! 🧪⚡', en: 'I solved “{level}” in Spark’s Workshop! 🧪⚡', pt: 'Resolvi “{level}” n’A Oficina da Faísca! 🧪⚡' },
  shareWinTextStars: { es: '¡Resolví «{level}» con {stars} ⭐ en El Taller de Chispa! 🧪⚡', en: 'I solved “{level}” with {stars} ⭐ in Spark’s Workshop! 🧪⚡', pt: 'Resolvi “{level}” com {stars} ⭐ n’A Oficina da Faísca! 🧪⚡' },
  shareSaved: { es: 'Listo: guardamos la imagen para que la compartas.', en: 'Done: the picture was saved so you can share it.', pt: 'Pronto: a imagem foi salva para você compartilhar.' },
  shareCopied: { es: 'Copiamos el texto y el enlace. ¡Pegalo donde quieras!', en: 'Text and link copied. Paste them anywhere!', pt: 'Texto e link copiados. Cole onde quiser!' },
} satisfies Record<string, LStr>;

export type XKey = keyof typeof X;
export const X_TEXTS: Record<XKey, LStr> = X;
export const tx = (k: XKey, vars: Record<string, string | number> = {}) =>
  L(X[k]).replace(/\{(\w+)\}/g, (_, v) => (v in vars ? String(vars[v]) : `{${v}}`));
