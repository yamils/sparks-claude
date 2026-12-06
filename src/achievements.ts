import type { LStr } from './core/types';
import { LEVEL_META as LEVELS, metaOfWorld as levelsOfWorld } from './levels/meta';
import { WORLDS } from './levels/worlds';
import { save, store } from './storage';

/**
 * Gamification layer, designed for kids (from about 7) and still fun for grown-ups:
 *  - competence: visible progress bars and tiers (bronze → gold)
 *  - collection: an album of experiments and badges to complete
 *  - surprise: a few secret badges discovered by playing around
 *  - self-expression: every badge adds stars to spend in the shop (see shop.ts)
 *  - effort is celebrated as much as skill ("I didn't give up")
 * Deliberately NOT included: daily streaks, timers, loss of progress,
 * leaderboards against other kids or anything paid.
 */

export type Tier = 'bronze' | 'silver' | 'gold' | 'special';

export interface Achievement {
  id: string;
  icon: string;
  tier: Tier;
  name: LStr;
  desc: LStr;
  secret?: boolean;
  progress: () => { cur: number; goal: number };
}

const S = () => store();
const doneLevels = () => LEVELS.filter((l) => (S().stars[l.id] ?? 0) > 0);
const totalStars = () => LEVELS.reduce((a, l) => a + (S().stars[l.id] ?? 0), 0);
const stat = (k: string) => S().stats[k] ?? 0;
const count = (r: Record<string, unknown>) => Object.values(r).filter(Boolean).length;
const p = (cur: number, goal: number) => ({ cur: Math.min(cur, goal), goal });

const STAR_TIERS: [number, Tier, LStr][] = [
  [10, 'bronze', { es: 'Primeras estrellas', en: 'First stars', pt: 'Primeiras estrelas', fr: 'Premières étoiles', it: 'Prime stelle' }],
  [30, 'silver', { es: 'Cielo estrellado', en: 'Starry sky', pt: 'Céu estrelado', fr: 'Ciel étoilé', it: 'Cielo stellato' }],
  [60, 'gold', { es: 'Constelación', en: 'Constellation', pt: 'Constelação', fr: 'Constellation', it: 'Costellazione' }],
  [90, 'special', { es: 'Galaxia completa', en: 'Whole galaxy', pt: 'Galáxia completa', fr: 'Galaxie complète', it: 'Galassia completa' }],
  [120, 'gold', { es: 'Supernova', en: 'Supernova', pt: 'Supernova', fr: 'Supernova', it: 'Supernova' }],
  [150, 'special', { es: 'Universo entero', en: 'The whole universe', pt: 'Universo inteiro', fr: 'L’univers entier', it: 'L’universo intero' }],
  [240, 'special', { es: 'Todas las estrellas', en: 'Every single star', pt: 'Todas as estrelas', fr: 'Toutes les étoiles', it: 'Tutte le stelle' }],
];

/** the level editor is paused for now: its badges are hidden until it comes back */
export const EDITOR_ENABLED = false;
const EDITOR_BADGES = ['creator', 'sharer', 'guest'];

export const ACHIEVEMENTS: Achievement[] = ([] as Achievement[]).concat([
  ...STAR_TIERS.map(([n, tier, name]) => ({
    id: `stars${n}`, icon: '⭐', tier, name,
    desc: { es: `Juntá ${n} estrellas.`, en: `Collect ${n} stars.`, pt: `Junte ${n} estrelas.`, fr: `Récolte ${n} étoiles.`, it: `Raccogli ${n} stelle.` },
    progress: () => p(totalStars(), n),
  })),
  ...WORLDS.map((w) => ({
    id: `world${w.n}`, icon: w.emoji, tier: (w.challenge ? 'special' : w.n <= 2 ? 'bronze' : w.n <= 4 ? 'silver' : 'gold') as Tier,
    name: { es: `${w.name.es}: ¡completo!`, en: `${w.name.en}: complete!`, pt: `${w.name.pt ?? w.name.es}: completo!`, fr: `${w.name.fr ?? w.name.es} : c’est gagné !`, it: `${w.name.it ?? w.name.es}: tutto fatto!` },
    desc: { es: `Ganá todos los niveles de ${w.name.es}.`, en: `Win every level in ${w.name.en}.`, pt: `Vença todas as fases de “${w.name.pt ?? w.name.es}”.`, fr: `Gagne tous les niveaux de « ${w.name.fr ?? w.name.es} ».`, it: `Vinci tutti i livelli di “${w.name.it ?? w.name.es}”.` },
    progress: () => p(levelsOfWorld(w.n).filter((l) => (S().stars[l.id] ?? 0) > 0).length, levelsOfWorld(w.n).length),
  })),
  { id: 'perfect5', icon: '🌟', tier: 'silver', name: { es: 'Perfeccionista', en: 'Perfectionist', pt: 'Perfeccionista', fr: 'Perfectionniste', it: 'Perfezionista' }, desc: { es: 'Conseguí las 3 estrellas en 5 niveles.', en: 'Get all 3 stars on 5 levels.', pt: 'Consiga as 3 estrelas em 5 fases.', fr: 'Obtiens les 3 étoiles dans 5 niveaux.', it: 'Ottieni tutte e 3 le stelle in 5 livelli.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 5) },
  { id: 'perfect20', icon: '💫', tier: 'gold', name: { es: 'Cazador de chispas', en: 'Spark hunter', pt: 'Caçador de faíscas', fr: 'Chasse aux étincelles', it: 'Caccia alle scintille' }, desc: { es: 'Conseguí las 3 estrellas en 20 niveles.', en: 'Get all 3 stars on 20 levels.', pt: 'Consiga as 3 estrelas em 20 fases.', fr: 'Obtiens les 3 étoiles dans 20 niveaux.', it: 'Ottieni tutte e 3 le stelle in 20 livelli.' }, progress: () => p(LEVELS.filter((l) => (S().stars[l.id] ?? 0) >= 3).length, 20) },
  { id: 'elegant1', icon: '🏅', tier: 'bronze', name: { es: 'Menos es más', en: 'Less is more', pt: 'Menos é mais', fr: 'Moins, c’est mieux', it: 'Meno è meglio' }, desc: { es: 'Resolvé un nivel con una solución elegante.', en: 'Solve a level with an elegant solution.', pt: 'Resolva uma fase com uma solução elegante.', fr: 'Résous un niveau avec une solution élégante.', it: 'Risolvi un livello con una soluzione elegante.' }, progress: () => p(count(S().elegant), 1) },
  { id: 'elegant10', icon: '🎖️', tier: 'gold', name: { es: 'Ingeniería fina', en: 'Fine engineering', pt: 'Engenharia fina', fr: 'Ingénierie de précision', it: 'Ingegneria fine' }, desc: { es: 'Conseguí 10 soluciones elegantes.', en: 'Get 10 elegant solutions.', pt: 'Consiga 10 soluções elegantes.', fr: 'Trouve 10 solutions élégantes.', it: 'Trova 10 soluzioni eleganti.' }, progress: () => p(count(S().elegant), 10) },
  // creative solutions: solved differently from the reference ("¡Otra forma!")
  { id: 'otra1', icon: '💡', tier: 'bronze', name: { es: '¡Otra forma!', en: 'Another way!', pt: 'Outro jeito!', fr: 'Une autre façon !', it: 'Un altro modo!' }, desc: { es: 'Resolvé un nivel a tu manera, distinto de la solución de Chispa.', en: 'Solve a level your own way, different from Spark’s solution.', pt: 'Resolva uma fase do seu jeito, diferente da solução da Faísca.', fr: 'Résous un niveau à ta façon, pas comme la solution d’Étincelle.', it: 'Risolvi un livello a modo tuo, diverso dalla soluzione di Scintilla.' }, progress: () => p(count(S().otherWay ?? {}), 1) },
  { id: 'otra5', icon: '🧩', tier: 'silver', name: { es: 'Mente creativa', en: 'Creative mind', pt: 'Mente criativa', fr: 'Esprit créatif', it: 'Mente creativa' }, desc: { es: 'Encontrá otra forma en 5 niveles.', en: 'Find another way on 5 levels.', pt: 'Encontre outro jeito em 5 fases.', fr: 'Trouve une autre façon dans 5 niveaux.', it: 'Trova un altro modo in 5 livelli.' }, progress: () => p(count(S().otherWay ?? {}), 5) },
  { id: 'otra15', icon: '🌈', tier: 'gold', name: { es: 'Inventor original', en: 'Original inventor', pt: 'Inventor original', fr: 'Pure originalité', it: 'Pura originalità' }, desc: { es: 'Encontrá otra forma en 15 niveles.', en: 'Find another way on 15 levels.', pt: 'Encontre outro jeito em 15 fases.', fr: 'Trouve une autre façon dans 15 niveaux.', it: 'Trova un altro modo in 15 livelli.' }, progress: () => p(count(S().otherWay ?? {}), 15) },
  // "Desafíos extra" on levels already solved (see core/challenge.ts)
  { id: 'chal5', icon: '🎯', tier: 'bronze', name: { es: 'Desafiante', en: 'Up for a challenge', pt: 'Desafiante', fr: 'Défi relevé', it: 'Sfida accettata' }, desc: { es: 'Superá 5 desafíos extra.', en: 'Beat 5 extra challenges.', pt: 'Supere 5 desafios extras.', fr: 'Réussis 5 défis bonus.', it: 'Supera 5 sfide extra.' }, progress: () => p(count(S().challenges ?? {}), 5) },
  { id: 'chal25', icon: '🏹', tier: 'silver', name: { es: 'Cazadesafíos', en: 'Challenge hunter', pt: 'Caça-desafios', fr: 'Chasse aux défis', it: 'Caccia alle sfide' }, desc: { es: 'Superá 25 desafíos extra.', en: 'Beat 25 extra challenges.', pt: 'Supere 25 desafios extras.', fr: 'Réussis 25 défis bonus.', it: 'Supera 25 sfide extra.' }, progress: () => p(count(S().challenges ?? {}), 25) },
  { id: 'chal60', icon: '🥇', tier: 'gold', name: { es: 'Maestro de los desafíos', en: 'Challenge master', pt: 'Mestre dos desafios', fr: 'As des défis', it: 'Asso delle sfide' }, desc: { es: 'Superá 60 desafíos extra.', en: 'Beat 60 extra challenges.', pt: 'Supere 60 desafios extras.', fr: 'Réussis 60 défis bonus.', it: 'Supera 60 sfide extra.' }, progress: () => p(count(S().challenges ?? {}), 60) },
  // "Modo ingeniero": the same level with more of the machine to build (challenge id "build")
  { id: 'eng5', icon: '🛠️', tier: 'silver', name: { es: 'Ingeniería', en: 'Engineering', pt: 'Engenharia', fr: 'Ingénierie', it: 'Ingegneria' }, desc: { es: 'Resolvé 5 niveles en modo ingeniero.', en: 'Solve 5 levels in engineer mode.', pt: 'Resolva 5 fases no modo engenheiro.', fr: 'Résous 5 niveaux en mode ingénieur.', it: 'Risolvi 5 livelli in modalità ingegnere.' }, progress: () => p(Object.keys(S().challenges ?? {}).filter((k) => k.endsWith('/build')).length, 5) },
  { id: 'eng25', icon: '🏗️', tier: 'gold', name: { es: 'Gran ingeniería', en: 'Master engineering', pt: 'Grande engenharia', fr: 'Grande ingénierie', it: 'Grande ingegneria' }, desc: { es: 'Resolvé 25 niveles en modo ingeniero.', en: 'Solve 25 levels in engineer mode.', pt: 'Resolva 25 fases no modo engenheiro.', fr: 'Résous 25 niveaux en mode ingénieur.', it: 'Risolvi 25 livelli in modalità ingegnere.' }, progress: () => p(Object.keys(S().challenges ?? {}).filter((k) => k.endsWith('/build')).length, 25) },
  { id: 'firsttry3', icon: '👌', tier: 'bronze', name: { es: '¡De una!', en: 'Nailed it!', pt: 'De primeira!', fr: 'Du premier coup !', it: 'Al primo colpo!' }, desc: { es: 'Ganá 3 niveles al primer intento.', en: 'Win 3 levels on the first try.', pt: 'Vença 3 fases na primeira tentativa.', fr: 'Gagne 3 niveaux du premier coup.', it: 'Vinci 3 livelli al primo tentativo.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 3) },
  { id: 'firsttry12', icon: '🧠', tier: 'gold', name: { es: 'Mente brillante', en: 'Bright mind', pt: 'Mente brilhante', fr: 'Esprit brillant', it: 'Mente brillante' }, desc: { es: 'Ganá 12 niveles al primer intento.', en: 'Win 12 levels on the first try.', pt: 'Vença 12 fases na primeira tentativa.', fr: 'Gagne 12 niveaux du premier coup.', it: 'Vinci 12 livelli al primo tentativo.' }, progress: () => p(doneLevels().filter((l) => S().tries[l.id] === 1).length, 12) },
  { id: 'persist', icon: '💪', tier: 'silver', name: { es: '¡No me rindo!', en: 'Never give up!', pt: 'Eu não desisto!', fr: 'Je n’abandonne pas !', it: 'Non mi arrendo!' }, desc: { es: 'Ganá un nivel después de 5 intentos o más.', en: 'Win a level after 5 or more tries.', pt: 'Vença uma fase depois de 5 tentativas ou mais.', fr: 'Gagne un niveau après 5 essais ou plus.', it: 'Vinci un livello dopo 5 tentativi o più.' }, progress: () => p(doneLevels().filter((l) => (S().tries[l.id] ?? 0) >= 5).length, 1) },
  { id: 'home1', icon: '🏠', tier: 'bronze', name: { es: 'Científico en casa', en: 'Home scientist', pt: 'Cientista em casa', fr: 'Science à la maison', it: 'Scienza in casa' }, desc: { es: 'Probá en casa un experimento del cuaderno.', en: 'Try one notebook experiment at home.', pt: 'Teste em casa um experimento do caderno.', fr: 'Essaie à la maison une expérience du carnet.', it: 'Prova a casa un esperimento del quaderno.' }, progress: () => p(count(S().tried), 1) },
  { id: 'home5', icon: '🔬', tier: 'silver', name: { es: 'Laboratorio familiar', en: 'Family lab', pt: 'Laboratório da família', fr: 'Labo en famille', it: 'Laboratorio di famiglia' }, desc: { es: 'Probá 5 experimentos en casa.', en: 'Try 5 experiments at home.', pt: 'Teste 5 experimentos em casa.', fr: 'Essaie 5 expériences à la maison.', it: 'Prova 5 esperimenti a casa.' }, progress: () => p(count(S().tried), 5) },
  { id: 'home15', icon: '🧪', tier: 'gold', name: { es: 'Gran científico', en: 'Great scientist', pt: 'Grande cientista', fr: 'Esprit scientifique', it: 'Spirito scientifico' }, desc: { es: 'Probá 15 experimentos en casa.', en: 'Try 15 experiments at home.', pt: 'Teste 15 experimentos em casa.', fr: 'Essaie 15 expériences à la maison.', it: 'Prova 15 esperimenti a casa.' }, progress: () => p(count(S().tried), 15) },
  { id: 'creator', icon: '✏️', tier: 'bronze', name: { es: 'Diseñador de niveles', en: 'Level designer', pt: 'Designer de fases', fr: 'Conception de niveaux', it: 'Progettare livelli' }, desc: { es: 'Creá y guardá tu propio nivel.', en: 'Create and save your own level.', pt: 'Crie e salve sua própria fase.', fr: 'Crée et enregistre ton propre niveau.', it: 'Crea e salva il tuo livello.' }, progress: () => p(stat('created'), 1) },
  { id: 'sharer', icon: '🔗', tier: 'bronze', name: { es: 'Compartir es inventar', en: 'Sharing is inventing', pt: 'Compartilhar é inventar', fr: 'Partager, c’est inventer', it: 'Condividere è inventare' }, desc: { es: 'Compartí el código de un nivel tuyo.', en: 'Share the code of one of your levels.', pt: 'Compartilhe o código de uma fase sua.', fr: 'Partage le code d’un de tes niveaux.', it: 'Condividi il codice di un tuo livello.' }, progress: () => p(stat('shared'), 1) },
  { id: 'guest', icon: '🎁', tier: 'bronze', name: { es: 'Nivel de regalo', en: 'Gift level', pt: 'Fase de presente', fr: 'Niveau cadeau', it: 'Livello regalo' }, desc: { es: 'Jugá un nivel que te compartieron.', en: 'Play a level someone shared with you.', pt: 'Jogue uma fase que alguém compartilhou com você.', fr: 'Joue à un niveau que quelqu’un a partagé avec toi.', it: 'Gioca un livello che qualcuno ha condiviso con te.' }, progress: () => p(stat('imported'), 1) },
  { id: 'slowmo', icon: '🐢', tier: 'bronze', name: { es: 'Ojo de científico', en: 'Scientist’s eye', pt: 'Olho de cientista', fr: 'Œil de scientifique', it: 'Occhio scientifico' }, desc: { es: 'Mirá un invento en cámara lenta.', en: 'Watch an invention in slow motion.', pt: 'Veja uma invenção em câmera lenta.', fr: 'Regarde une invention au ralenti.', it: 'Guarda un’invenzione al rallentatore.' }, progress: () => p(stat('slowmo'), 1) },
  { id: 'fastfwd', icon: '🚀', tier: 'bronze', name: { es: '¡A toda máquina!', en: 'Full speed!', pt: 'A todo vapor!', fr: 'À toute vitesse !', it: 'A tutta velocità!' }, desc: { es: 'Mirá un invento a velocidad ×2.', en: 'Watch an invention at ×2 speed.', pt: 'Veja uma invenção na velocidade ×2.', fr: 'Regarde une invention en vitesse ×2.', it: 'Guarda un’invenzione a velocità ×2.' }, progress: () => p(stat('fastfwd'), 1) },
  { id: 'trails', icon: '〰️', tier: 'bronze', name: { es: 'Rastreador', en: 'Tracker', pt: 'Rastreador', fr: 'Sur la piste', it: 'Sulle tracce' }, desc: { es: 'Activá el rastro para ver una trayectoria.', en: 'Turn on trails to see a trajectory.', pt: 'Ative o rastro para ver uma trajetória.', fr: 'Active la trace pour voir une trajectoire.', it: 'Attiva la scia per vedere una traiettoria.' }, progress: () => p(stat('trails'), 1) },
  // secret badges: found by experimenting
  { id: 'astronaut', icon: '🧑‍🚀', tier: 'special', secret: true, name: { es: 'Astronauta', en: 'Astronaut', pt: 'Astronauta', fr: 'Astronaute', it: 'Astronauta' }, desc: { es: 'Probaste un invento con la gravedad de la Luna o del espacio.', en: 'You ran an invention with Moon or space gravity.', pt: 'Você testou uma invenção com a gravidade da Lua ou do espaço.', fr: 'Tu as testé une invention avec la gravité de la Lune ou de l’espace.', it: 'Hai provato un’invenzione con la gravità della Luna o dello spazio.' }, progress: () => p(stat('lowgrav'), 1) },
  { id: 'vacuum', icon: '🌌', tier: 'special', secret: true, name: { es: 'Sin aire', en: 'No air', pt: 'Sem ar', fr: 'Sans air', it: 'Senz’aria' }, desc: { es: 'Hiciste funcionar un invento en el vacío.', en: 'You ran an invention in a vacuum.', pt: 'Você fez uma invenção funcionar no vácuo.', fr: 'Tu as fait marcher une invention dans le vide.', it: 'Hai fatto funzionare un’invenzione nel vuoto.' }, progress: () => p(stat('vacuum'), 1) },
  { id: 'party', icon: '🎈', tier: 'special', secret: true, name: { es: 'Fiesta de globos', en: 'Balloon party', pt: 'Festa dos balões', fr: 'Fête des ballons', it: 'Festa dei palloncini' }, desc: { es: 'Reventaste 3 globos en una sola corrida.', en: 'You popped 3 balloons in a single run.', pt: 'Você estourou 3 balões numa única rodada.', fr: 'Tu as fait éclater 3 ballons en un seul essai.', it: 'Hai fatto scoppiare 3 palloncini in una sola prova.' }, progress: () => p(stat('popsRun'), 3) },
  { id: 'boing', icon: '🦘', tier: 'special', secret: true, name: { es: 'Superrebote', en: 'Super bounce', pt: 'Superquique', fr: 'Super rebond', it: 'Super rimbalzo' }, desc: { es: '5 rebotes en trampolín en una sola corrida.', en: 'You got 5 trampoline bounces in a single run.', pt: '5 quiques na cama elástica numa única rodada.', fr: '5 rebonds sur le trampoline en un seul essai.', it: '5 rimbalzi sul trampolino in una sola prova.' }, progress: () => p(stat('boingsRun'), 5) },
  { id: 'flash5', icon: '⚡', tier: 'silver', name: { es: 'Rápido como el rayo', en: 'Quick as lightning', pt: 'Rápido como um raio', fr: 'Rapide comme l’éclair', it: 'Veloce come un fulmine' }, desc: { es: 'Ganá 5 niveles relámpago.', en: 'Win 5 lightning levels.', pt: 'Vença 5 fases relâmpago.', fr: 'Gagne 5 niveaux éclair.', it: 'Vinci 5 livelli lampo.' }, progress: () => p(stat('flashWins'), 5) },
  { id: 'finale1', icon: '🏆', tier: 'gold', name: { es: 'Gran inventor', en: 'Great inventor', pt: 'Grande inventor', fr: 'Coup de génie', it: 'Colpo di genio' }, desc: { es: 'Completá tu primer gran final.', en: 'Complete your first grand finale.', pt: 'Complete seu primeiro grande final.', fr: 'Termine ta première grande finale.', it: 'Completa il tuo primo gran finale.' }, progress: () => p(stat('finaleWins'), 1) },
  { id: 'finale10', icon: '👑', tier: 'special', name: { es: 'Maestro del taller', en: 'Workshop master', pt: 'Mestre da oficina', fr: 'As de l’atelier', it: 'Asso della bottega' }, desc: { es: 'Completá los 10 grandes finales.', en: 'Complete all 10 grand finales.', pt: 'Complete os 10 grandes finais.', fr: 'Termine les 10 grandes finales.', it: 'Completa tutti e 10 i gran finali.' }, progress: () => p(stat('finaleWins'), 10) },
  { id: 'chain12', icon: '⛓️', tier: 'special', name: { es: 'Reacción en cadena', en: 'Chain reaction', pt: 'Reação em cadeia', fr: 'Réaction en chaîne', it: 'Reazione a catena' }, desc: { es: 'Armá un invento que ponga en marcha 12 piezas en una sola corrida.', en: 'Build an invention that sets 12 parts in motion in a single run.', pt: 'Monte uma invenção que ponha 12 peças em movimento numa única rodada.', fr: 'Construis une invention qui met 12 pièces en mouvement en un seul essai.', it: 'Costruisci un’invenzione che metta in movimento 12 pezzi in una sola prova.' }, progress: () => p(stat('chainRun'), 12) },
  { id: 'domino20', icon: '🎳', tier: 'special', secret: true, name: { es: 'Efecto dominó', en: 'Domino effect', pt: 'Efeito dominó', fr: 'Effet domino', it: 'Effetto domino' }, desc: { es: 'Tiraste 20 dominós en una sola corrida.', en: 'You toppled 20 dominoes in a single run.', pt: 'Você derrubou 20 dominós numa única rodada.', fr: 'Tu as fait tomber 20 dominos en un seul essai.', it: 'Hai fatto cadere 20 tessere del domino in una sola prova.' }, progress: () => p(stat('dominoRun'), 20) },
]).filter((a) => EDITOR_ENABLED || !EDITOR_BADGES.includes(a.id));

// ------------------------------------------------------------------ ranks & XP
export const RANKS: { xp: number; icon: string; name: LStr }[] = [
  { xp: 0, icon: '🔩', name: { es: 'Aprendiz', en: 'Apprentice', pt: 'Aprendiz', fr: 'Premiers pas', it: 'Apprendista' } },
  { xp: 120, icon: '🔧', name: { es: 'Ayudante de taller', en: 'Workshop helper', pt: 'Ajudante da oficina', fr: 'Aide d’atelier', it: 'Aiutante di bottega' } },
  { xp: 300, icon: '⚙️', name: { es: 'Mente inventora', en: 'Inventive mind', pt: 'Mente inventora', fr: 'Esprit inventif', it: 'Mente inventiva' } },
  { xp: 550, icon: '🚀', name: { es: 'Ingenio en marcha', en: 'Genius in motion', pt: 'Ideias a mil', fr: 'Génie en marche', it: 'Ingegno in moto' } },
  { xp: 850, icon: '🏆', name: { es: 'Genio del taller', en: 'Workshop genius', pt: 'Gênio da oficina', fr: 'Génie de l’atelier', it: 'Genio della bottega' } },
  { xp: 1200, icon: '🕰️', name: { es: 'Guardián del Gran Reloj', en: 'Keeper of the Great Clock', pt: 'Guardião do Grande Relógio', fr: 'Garde de la Grande Horloge', it: 'Custode del Grande Orologio' } },
  { xp: 1700, icon: '👑', name: { es: 'Leyenda de Chispa', en: 'Spark legend', pt: 'Lenda da Faísca', fr: 'Légende d’Étincelle', it: 'Leggenda di Scintilla' } },
];

export function xp() {
  const tierXp: Record<Tier, number> = { bronze: 20, silver: 40, gold: 70, special: 50 };
  const ach = ACHIEVEMENTS.filter((a) => S().achievements[a.id]).reduce((acc, a) => acc + tierXp[a.tier], 0);
  return totalStars() * 10 + count(S().elegant) * 15 + count(S().otherWay ?? {}) * 15 + count(S().challenges ?? {}) * 15 + count(S().tried) * 20 + ach;
}

export function rank(x = xp()) {
  let i = 0;
  while (i + 1 < RANKS.length && x >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1];
  return { i, ...RANKS[i], next, frac: next ? (x - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1 };
}

// ------------------------------------------------------------------ tracking
const listeners: ((a: Achievement[]) => void)[] = [];
export const onUnlock = (f: (a: Achievement[]) => void) => { listeners.push(f); };

/** Records a counter. mode 'max' keeps the best single run, 'add' accumulates. */
export function track(key: string, value = 1, mode: 'max' | 'add' = 'add') {
  const s = S().stats;
  s[key] = mode === 'max' ? Math.max(s[key] ?? 0, value) : (s[key] ?? 0) + value;
  save();
  return checkAchievements();
}

/** Unlocks whatever is now complete; returns the newly unlocked ones. */
export function checkAchievements(silent = false): Achievement[] {
  const fresh: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (S().achievements[a.id]) continue;
    const { cur, goal } = a.progress();
    if (cur >= goal) { S().achievements[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) { save(); if (!silent) listeners.forEach((f) => f(fresh)); }
  return fresh;
}

/** Notebook items the player hasn't opened yet (drives the red dot on the title screen). */
export function unseenCount() {
  const x = LEVELS.filter((l) => (S().stars[l.id] ?? 0) > 0 && !S().seen[`x:${l.id}`]).length;
  const a = ACHIEVEMENTS.filter((ac) => S().achievements[ac.id] && !S().seen[`a:${ac.id}`]).length;
  return x + a;
}
