import { L } from '../i18n';
import type { LStr } from '../core/types';

// Texts of the weekly challenge, the level creator card, shared-level links and sharing a win.
// Kept apart from src/i18n.ts so they ship already in the three languages.

const X = {
  chipWorld: { es: '¡Mundo completo!', en: 'World complete!', pt: 'Mundo completo!' },
  chipElegant: { es: 'Elegante', en: 'Elegant', pt: 'Elegante' },
  videoTitle: { es: 'Grabar el invento', en: 'Record the invention', pt: 'Gravar a invenção' },
  videoNote: { es: 'El video se arma en este dispositivo y no se guarda solo: lo guardás o lo compartís si querés.', en: 'The video is made on this device and isn’t saved by itself: you save or share it if you want.', pt: 'O vídeo é feito neste aparelho e não fica salvo sozinho: você salva ou compartilha se quiser.' },
  videoWide: { es: 'Horizontal', en: 'Landscape', pt: 'Horizontal' },
  videoWideSub: { es: 'Para la compu o la tele', en: 'For a computer or TV', pt: 'Para o computador ou a TV' },
  videoTall: { es: 'Vertical', en: 'Portrait', pt: 'Vertical' },
  videoTallSub: { es: 'Para estados, Reels y Shorts', en: 'For statuses, Reels and Shorts', pt: 'Para status, Reels e Shorts' },
  videoTallCheck: { es: 'Video vertical (para estados y Reels)', en: 'Portrait video (for statuses and Reels)', pt: 'Vídeo vertical (para status e Reels)' },
  dareItem: { es: 'Desafiar a otra familia', en: 'Challenge another family', pt: 'Desafiar outra família' },
  dareAsk: { es: '¿Lo podés resolver?', en: 'Can you solve it?', pt: 'Você consegue resolver?' },
  dareText: { es: '¿Lo podés resolver? Te desafío a «{level}» en El Taller de Yamil: se juega gratis, sin instalar nada 🧪⚡', en: 'Can you solve it? I challenge you to “{level}” in Yamil’s Workshop: free to play, nothing to install 🧪⚡', pt: 'Você consegue resolver? Desafio você em “{level}” n’A Oficina do Yamil: grátis, sem instalar nada 🧪⚡' },
  dareWelcome: { es: '¡Te desafiaron! ¿Podés hacer que funcione?', en: 'You’ve been challenged! Can you make it work?', pt: 'Você foi desafiado! Consegue fazer funcionar?' },
  dareGetApp: { es: 'Seguí gratis en la app', en: 'Keep playing in the app', pt: 'Continue grátis no app' },
  askShare: { es: 'Para los grandes: ¿les gusta? Cuéntenselo a otra familia', en: 'For grown-ups: enjoying it? Tell another family', pt: 'Para os adultos: estão gostando? Contem para outra família' },
  missionKicker: { es: 'Tu misión', en: 'Your mission', pt: 'Sua missão' },
  missionStars: { es: 'Bonus: hacé que tu invento toque las ⭐ para ganar más estrellas.', en: 'Bonus: make your invention touch the ⭐ to earn more stars.', pt: 'Bônus: faça sua invenção tocar nas ⭐ para ganhar mais estrelas.' },
  briefMore: { es: 'Pensar antes', en: 'Think first', pt: 'Pensar antes' },
  briefLess: { es: 'Menos', en: 'Less', pt: 'Menos' },
  chainBestTitle: { es: 'Tu cadena más larga en este nivel', en: 'Your longest chain on this level', pt: 'Sua maior cadeia nesta fase' },
  chipRecord: { es: '¡Récord! Cadena de {n}', en: 'Record! Chain of {n}', pt: 'Recorde! Cadeia de {n}' },
  postcardChain: { es: 'Reacción en cadena de {n} piezas', en: 'Chain reaction of {n} parts', pt: 'Reação em cadeia de {n} peças' },
  chipOtherWay: { es: 'A tu manera', en: 'Your own way', pt: 'Do seu jeito' },
  chipExperiment: { es: 'Experimento nuevo', en: 'New experiment', pt: 'Experimento novo' },
  chipChallenge1: { es: 'Desafío nuevo', en: 'New challenge', pt: 'Desafio novo' },
  chipChallengeN: { es: '{n} desafíos nuevos', en: '{n} new challenges', pt: '{n} desafios novos' },
  rotateOk: { es: '¡Listo!', en: 'Done!', pt: 'Pronto!' },
  rotateOkHelp: { es: 'Si ya lo giraste y este cartel sigue, tocá «¡Listo!».', en: 'If you already turned it and this is still here, tap “Done!”.', pt: 'Se você já virou e este aviso continua, toque em «Pronto!».' },
  flashOpened: { es: '¡Se abrió un nivel rápido!', en: 'A quick level opened!', pt: 'Abriu uma fase rápida!' },
  finaleOpened: { es: '¡Se abrió el gran final del mundo!', en: 'The world’s grand finale opened!', pt: 'Abriu o grande final do mundo!' },
  flashTag: { es: 'Relámpago', en: 'Lightning', pt: 'Relâmpago' },
  finaleTag: { es: 'Gran final', en: 'Grand finale', pt: 'Grande final' },
  flashLocked: { es: 'Se abre cuando ganes el nivel {n}.', en: 'Opens when you win level {n}.', pt: 'Abre quando você vencer a fase {n}.' },
  finaleLocked: { es: 'El gran final se abre cuando termines todos los niveles de este mundo.', en: 'The grand finale opens when you finish every level of this world.', pt: 'O grande final abre quando você terminar todas as fases deste mundo.' },
  chainCheer: { es: '¡Reacción en cadena de {n} piezas!', en: 'A {n}-part chain reaction!', pt: 'Reação em cadeia de {n} peças!' },
  skipLine: { es: 'Si te trabaste, el nivel siguiente ya está abierto: podés volver a este después.', en: 'Stuck? The next level is open: you can come back to this one later.', pt: 'Travou? A próxima fase já está aberta: dá para voltar a esta depois.' },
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
