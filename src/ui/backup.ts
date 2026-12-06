import { L, LOCALE, getLang } from '../i18n';
import type { LStr } from '../core/types';
import { chispaSVG } from '../render/mascot';
import { COLORS } from '../shop';
import {
  BACKUP_MAX_BYTES, applyBackup, backupFileName, decodeBackupCode, encodeBackupCode, exportBackup, listPlayers, readBackup,
  type BackupError, type ParsedBackup,
  setDeviceSetting,
} from '../storage';
import { confirmBox, h, modal, toast } from './dom';
import { uic } from './uiIcons';
import { fitPanel } from './fit';
import { isNative, shareBackupNative } from '../native';
import './backup.css';

/**
 * Backup of player progress, for families: a file or a text code that stays on the device until
 * the family decides where to keep it (Downloads, Drive, a chat with themselves...). The game
 * never sends anything anywhere.
 */
const S = {
  title: { es: 'Copia de seguridad', en: 'Backup', pt: 'Cópia de segurança', fr: 'Sauvegarde', it: 'Copia di sicurezza' },
  intro: {
    es: 'Guardá las estrellas, medallas y cosas de la tienda por si se borran los datos del navegador o cambiás de dispositivo. La copia queda en tu dispositivo; vos elegís dónde guardarla.',
    en: 'Keep stars, badges and shop items safe in case the browser data is cleared or you change devices. The backup stays on your device; you choose where to keep it.',
    pt: 'Guarde as estrelas, medalhas e coisas da loja caso os dados do navegador sejam apagados ou você troque de aparelho. A cópia fica no seu aparelho; você escolhe onde guardá-la.',
    fr: 'Mettez à l’abri les étoiles, les médailles et les achats de la boutique, au cas où les données du navigateur seraient effacées ou si vous changez d’appareil. La sauvegarde reste sur votre appareil ; c’est vous qui choisissez où la garder.',
    it: 'Salva le stelle, le medaglie e le cose del negozio, nel caso in cui i dati del browser vengano cancellati o tu cambi dispositivo. La copia resta sul tuo dispositivo; sei tu a scegliere dove conservarla.',
  },
  what: { es: 'Qué guardar:', en: 'What to save:', pt: 'O que guardar:', fr: 'À sauvegarder :', it: 'Cosa salvare:' },
  all: { es: 'Todos', en: 'Everyone', pt: 'Todos', fr: 'Tous', it: 'Tutti' },
  noName: { es: 'Sin nombre', en: 'No name', pt: 'Sem nome', fr: 'Sans nom', it: 'Senza nome' },
  saveFile: { es: 'Guardar copia', en: 'Save backup', pt: 'Salvar cópia', fr: 'Sauvegarder', it: 'Salva copia' },
  sendFile: { es: 'Enviar copia', en: 'Send backup', pt: 'Enviar cópia', fr: 'Envoyer', it: 'Invia copia' },
  copyCode: { es: 'Copiar código', en: 'Copy code', pt: 'Copiar código', fr: 'Copier le code', it: 'Copia codice' },
  restore: { es: 'Recuperar copia', en: 'Restore backup', pt: 'Recuperar cópia', fr: 'Restaurer', it: 'Ripristina copia' },
  close: { es: 'Cerrar', en: 'Close', pt: 'Fechar', fr: 'Fermer', it: 'Chiudi' },
  back: { es: 'Volver', en: 'Back', pt: 'Voltar', fr: 'Retour', it: 'Indietro' },
  saved: { es: 'Copia guardada (mirá en Descargas)', en: 'Backup saved (check Downloads)', pt: 'Cópia salva (veja em Downloads)', fr: 'Sauvegarde enregistrée (voir dans Téléchargements)', it: 'Copia salvata (guarda in Download)' },
  codeTitle: { es: 'Código de la copia', en: 'Backup code', pt: 'Código da cópia', fr: 'Code de sauvegarde', it: 'Codice della copia' },
  codeHelp: { es: 'Copialo y pegalo en una nota o en un mensaje para vos. Para recuperarlo, pegalo en «Recuperar copia».', en: 'Copy it and paste it into a note or a message to yourself. To restore it, paste it in “Restore backup”.', pt: 'Copie e cole numa nota ou numa mensagem para você mesmo. Para recuperar, cole em “Recuperar cópia”.', fr: 'Copiez-le et collez-le dans une note ou dans un message à vous-même. Pour restaurer, collez-le dans « Restaurer ».', it: 'Copialo e incollalo in una nota o in un messaggio a te stesso. Per recuperarlo, incollalo in “Ripristina copia”.' },
  copy: { es: 'Copiar', en: 'Copy', pt: 'Copiar', fr: 'Copier', it: 'Copia' },
  copied: { es: '¡Código copiado!', en: 'Code copied!', pt: 'Código copiado!', fr: 'Code copié !', it: 'Codice copiato!' },
  copyFail: { es: 'Mantené apretado el código para copiarlo', en: 'Press and hold the code to copy it', pt: 'Toque e segure o código para copiar', fr: 'Appuyez longuement sur le code pour le copier', it: 'Tieni premuto il codice per copiarlo' },
  restoreHelp: { es: 'Elegí el archivo de la copia o pegá el código.', en: 'Pick the backup file or paste the code.', pt: 'Escolha o arquivo da cópia ou cole o código.', fr: 'Choisissez le fichier de sauvegarde ou collez le code.', it: 'Scegli il file della copia o incolla il codice.' },
  pickFile: { es: 'Elegir archivo', en: 'Choose file', pt: 'Escolher arquivo', fr: 'Choisir un fichier', it: 'Scegli file' },
  paste: { es: 'Pegá el código acá', en: 'Paste the code here', pt: 'Cole o código aqui', fr: 'Collez le code ici', it: 'Incolla qui il codice' },
  readCode: { es: 'Leer código', en: 'Read code', pt: 'Ler código', fr: 'Lire le code', it: 'Leggi codice' },
  found: { es: 'Encontramos esta copia', en: 'We found this backup', pt: 'Encontramos esta cópia', fr: 'Nous avons trouvé cette sauvegarde', it: 'Abbiamo trovato questa copia' },
  from: { es: 'Del', en: 'From', pt: 'De', fr: 'Du', it: 'Del' },
  players1: { es: '1 jugador', en: '1 player', pt: '1 jogador', fr: '1 joueur', it: '1 giocatore' },
  playersN: { es: '{n} jugadores', en: '{n} players', pt: '{n} jogadores', fr: '{n} joueurs', it: '{n} giocatori' },
  badges: { es: 'medallas', en: 'badges', pt: 'medalhas', fr: 'médailles', it: 'medaglie' },
  how: { es: '¿Qué hacemos?', en: 'What should we do?', pt: 'O que vamos fazer?', fr: 'Que voulez-vous faire ?', it: 'Cosa facciamo?' },
  merge: { es: 'Sumar a los de acá', en: 'Add to the ones here', pt: 'Somar aos daqui', fr: 'Ajouter à ceux d’ici', it: 'Aggiungi a quelli di qui' },
  replace: { es: 'Reemplazar todo', en: 'Replace everything', pt: 'Substituir tudo', fr: 'Tout remplacer', it: 'Sostituisci tutto' },
  confirmReplace: {
    es: 'Se van a borrar los jugadores de este dispositivo ({names}) y en su lugar quedan los de la copia. ¿Seguimos?',
    en: 'The players on this device ({names}) will be removed and the ones in the backup will take their place. Go ahead?',
    pt: 'Os jogadores deste aparelho ({names}) serão apagados e os da cópia ficarão no lugar deles. Continuamos?',
    fr: 'Les joueurs de cet appareil ({names}) vont être effacés et remplacés par ceux de la sauvegarde. On continue ?',
    it: 'I giocatori di questo dispositivo ({names}) verranno cancellati e al loro posto ci saranno quelli della copia. Continuiamo?',
  },
  yesReplace: { es: 'Sí, reemplazar', en: 'Yes, replace', pt: 'Sim, substituir', fr: 'Oui, remplacer', it: 'Sì, sostituisci' },
  doneTitle: { es: '¡Listo!', en: 'All done!', pt: 'Pronto!', fr: 'C’est fait !', it: 'Fatto!' },
  done: { es: 'Recuperamos {n}. Ya pueden seguir jugando donde lo dejaron.', en: 'We restored {n}. You can keep playing where you left off.', pt: 'Recuperamos {n}. Já dá para continuar jogando de onde pararam.', fr: 'Nous avons récupéré {n}. Vous pouvez reprendre la partie là où vous l’aviez laissée.', it: 'Abbiamo recuperato {n}. Potete continuare a giocare da dove eravate rimasti.' },
  go: { es: 'Seguir jugando', en: 'Keep playing', pt: 'Continuar jogando', fr: 'Continuer à jouer', it: 'Continua a giocare' },
  reading: { es: 'Leyendo…', en: 'Reading…', pt: 'Lendo…', fr: 'Lecture…', it: 'Lettura…' },
  gTitle: { es: 'Google Play Juegos', en: 'Google Play Games', pt: 'Google Play Games', fr: 'Google Play Jeux', it: 'Google Play Giochi' },
  gOff: { es: 'Opcional: guardá el avance de todos los jugadores en tu cuenta de Google Play Juegos, para no perderlo si cambiás de teléfono.', en: 'Optional: save every player’s progress to your Google Play Games account, so it isn’t lost if you change phones.', pt: 'Opcional: salve o progresso de todos os jogadores na sua conta do Google Play Games, para não perder se trocar de celular.', fr: 'Facultatif : sauvegardez la progression de tous les joueurs sur votre compte Google Play Jeux, pour ne pas la perdre si vous changez de téléphone.', it: 'Facoltativo: salva i progressi di tutti i giocatori nel tuo account Google Play Giochi, per non perderli se cambi telefono.' },
  gOn: { es: 'El avance se guarda solo en tu cuenta de Google Play Juegos.', en: 'Progress saves itself to your Google Play Games account.', pt: 'O progresso é salvo sozinho na sua conta do Google Play Games.', fr: 'La progression s’enregistre toute seule sur votre compte Google Play Jeux.', it: 'I progressi si salvano da soli nel tuo account Google Play Giochi.' },
  gLast: { es: 'Última vez: {t}', en: 'Last time: {t}', pt: 'Última vez: {t}', fr: 'Dernière fois : {t}', it: 'Ultima volta: {t}' },
  gEnable: { es: 'Guardar en Google Play Juegos', en: 'Save to Google Play Games', pt: 'Salvar no Google Play Games', fr: 'Sauvegarder sur Google Play Jeux', it: 'Salva su Google Play Giochi' },
  gNow: { es: 'Guardar ahora', en: 'Save now', pt: 'Salvar agora', fr: 'Sauvegarder maintenant', it: 'Salva ora' },
  gLoad: { es: 'Traer desde Google Play Juegos', en: 'Bring from Google Play Games', pt: 'Trazer do Google Play Games', fr: 'Récupérer depuis Google Play Jeux', it: 'Recupera da Google Play Giochi' },
  gStop: { es: 'Dejar de guardar', en: 'Stop saving', pt: 'Parar de salvar', fr: 'Arrêter la sauvegarde', it: 'Smetti di salvare' },
  gSaved: { es: '¡Guardado en Google Play Juegos!', en: 'Saved to Google Play Games!', pt: 'Salvo no Google Play Games!', fr: 'Sauvegardé sur Google Play Jeux !', it: 'Salvato su Google Play Giochi!' },
  gFail: { es: 'No se pudo conectar con Google Play Juegos. Revisá la conexión y que tengas la app Play Juegos.', en: 'Couldn’t connect to Google Play Games. Check the connection and that the Play Games app is installed.', pt: 'Não deu para conectar ao Google Play Games. Confira a conexão e se o app Play Games está instalado.', fr: 'Impossible de se connecter à Google Play Jeux. Vérifiez la connexion et que l’appli Play Jeux est installée.', it: 'Impossibile collegarsi a Google Play Giochi. Controlla la connessione e di avere l’app Play Giochi.' },
  gNone: { es: 'No encontramos un avance guardado en esa cuenta.', en: 'No saved progress was found on that account.', pt: 'Não encontramos progresso salvo nessa conta.', fr: 'Aucune progression sauvegardée n’a été trouvée sur ce compte.', it: 'Non abbiamo trovato progressi salvati in questo account.' },
  gPrivacy: { es: 'Solo se guarda el avance del juego (nombres, estrellas, logros). Se puede apagar cuando quieras.', en: 'Only game progress is saved (names, stars, badges). You can turn it off any time.', pt: 'Só o progresso do jogo é salvo (nomes, estrelas, conquistas). Dá para desligar quando quiser.', fr: 'Seule la progression du jeu est sauvegardée (noms, étoiles, succès). Vous pouvez la désactiver quand vous voulez.', it: 'Si salvano solo i progressi del gioco (nomi, stelle, traguardi). Puoi disattivarlo quando vuoi.' },
  err: {
    empty: { es: 'No hay nada para leer. Elegí un archivo o pegá un código.', en: 'There’s nothing to read. Pick a file or paste a code.', pt: 'Não há nada para ler. Escolha um arquivo ou cole um código.', fr: 'Il n’y a rien à lire. Choisissez un fichier ou collez un code.', it: 'Non c’è niente da leggere. Scegli un file o incolla un codice.' },
    tooBig: { es: 'Eso es demasiado grande para ser una copia del Taller.', en: 'That’s too big to be a Yamil’s Workshop backup.', pt: 'Isso é grande demais para ser uma cópia da Oficina.', fr: 'C’est trop gros pour être une sauvegarde de L’Atelier.', it: 'È troppo grande per essere una copia della Bottega.' },
    notJson: { es: 'Eso no parece una copia del Taller de Yamil. Revisá que sea el archivo o código correcto (completo).', en: 'That doesn’t look like a Yamil’s Workshop backup. Check that it’s the right file or code, and that it’s complete.', pt: 'Isso não parece uma cópia da Oficina do Yamil. Confira se é o arquivo ou código certo (completo).', fr: 'Cela ne ressemble pas à une sauvegarde de L’Atelier de Yamil. Vérifiez que c’est le bon fichier ou le bon code (en entier).', it: 'Questa non sembra una copia della Bottega di Yamil. Controlla che sia il file o il codice giusto (completo).' },
    foreign: { es: 'Eso no parece una copia del Taller de Yamil. Revisá que sea el archivo o código correcto (completo).', en: 'That doesn’t look like a Yamil’s Workshop backup. Check that it’s the right file or code, and that it’s complete.', pt: 'Isso não parece uma cópia da Oficina do Yamil. Confira se é o arquivo ou código certo (completo).', fr: 'Cela ne ressemble pas à une sauvegarde de L’Atelier de Yamil. Vérifiez que c’est le bon fichier ou le bon code (en entier).', it: 'Questa non sembra una copia della Bottega di Yamil. Controlla che sia il file o il codice giusto (completo).' },
    newer: { es: 'Esta copia es de una versión más nueva del juego. Actualizá el juego y probá otra vez.', en: 'This backup comes from a newer version of the game. Update the game and try again.', pt: 'Esta cópia é de uma versão mais nova do jogo. Atualize o jogo e tente de novo.', fr: 'Cette sauvegarde vient d’une version plus récente du jeu. Mettez le jeu à jour et réessayez.', it: 'Questa copia viene da una versione più nuova del gioco. Aggiorna il gioco e riprova.' },
    noPlayers: { es: 'La copia no tiene jugadores para recuperar.', en: 'The backup has no players to restore.', pt: 'A cópia não tem jogadores para recuperar.', fr: 'La sauvegarde ne contient aucun joueur à récupérer.', it: 'La copia non ha giocatori da recuperare.' },
  } as Record<BackupError, LStr>,
};
const t = (s: LStr, vars: Record<string, string | number> = {}) =>
  L(s).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
const playersLabel = (n: number) => (n === 1 ? t(S.players1) : t(S.playersN, { n }));

/** a copy was made (file, share, code or cloud): the reminder to save one waits a month (see backupNudge.ts) */
const backedUp = () => setDeviceSetting('backupAt', Date.now());

export function openBackup(): void {
  const body = h('div', { class: 'panel backup' });
  let restored = false;
  const close = modal(body, { onClose: () => { if (restored) location.reload(); } });
  const refit = () => { const box = body.parentElement; if (box) { box.style.zoom = ''; fitPanel(box, { min: 0.45, margin: 8 }); } };
  const show = (...children: (HTMLElement | null)[]) => {
    body.replaceChildren(
      h('button', { class: 'btn icon tiny bk-x', 'aria-label': L(S.close), title: L(S.close), html: '✕', onclick: () => close() }),
      ...children.filter((c): c is HTMLElement => !!c));
    refit();
    (body.querySelector('.bk-focus') as HTMLElement | null)?.focus({ preventScroll: true });
  };

  // ---------------------------------------------------------------- main
  let pick: string | 'all' = 'all';
  const exportIds = () => (pick === 'all' ? undefined : [pick]);
  const fileOf = () => {
    const json = JSON.stringify(exportBackup(exportIds()), null, 1);
    return new File([json], backupFileName(), { type: 'application/json' });
  };
  const canShareFiles = () => {
    // in the Android app "save" already opens the share sheet (see saveFile)
    if (isNative()) return false;
    try { return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] }); } catch { return false; }
  };

  const main = () => {
    const players = listPlayers();
    const seg = players.length > 1
      ? h('div', { class: 'bk-what' }, h('span', {}, L(S.what)),
          h('div', { class: 'seg' }, ...[{ id: 'all', name: L(S.all) }, ...players.map((p) => ({ id: p.id, name: p.name || L(S.noName) }))].map((o) =>
            h('button', { class: `btn small tog ${pick === o.id ? 'on' : ''}`, 'aria-pressed': String(pick === o.id), onclick: () => { pick = o.id; main(); } }, o.name))))
      : null;
    show(
      h('h3', {}, uic('backup'), L(S.title)),
      h('p', { class: 'bk-intro' }, L(S.intro)),
      seg,
      h('div', { class: 'bk-actions' },
        h('button', { class: 'btn primary', onclick: () => saveFile() }, uic('backup'), L(S.saveFile)),
        canShareFiles() ? h('button', { class: 'btn', onclick: () => sendFile() }, uic('share'), L(S.sendFile)) : null,
        h('button', { class: 'btn', onclick: () => codeView() }, `🔤 ${L(S.copyCode)}`),
        h('button', { class: 'btn bk-restore', onclick: () => restoreView() }, uic('restore'), L(S.restore))),
      cloudBox(),
    );
  };

  // ---------------------------------------------------------------- Google Play Games (Android app, optional)
  const cloudBox = () => {
    const box = h('div', { class: 'bk-cloud hidden' });
    void import('../cloud').then(async (c) => {
      if (!(await c.cloudAvailable()) || !box.isConnected) return;
      const busy = (b: boolean) => box.querySelectorAll<HTMLButtonElement>('button').forEach((x) => (x.disabled = b));
      const last = c.lastCloudSave();
      const when = last ? new Date(last).toLocaleString(LOCALE[getLang()], { dateStyle: 'short', timeStyle: 'short' }) : '';
      const act = (label: string, fn: () => Promise<void>, cls = 'btn small') => h('button', { class: cls, onclick: async () => { busy(true); try { await fn(); } finally { busy(false); } } }, label);
      box.replaceChildren(
        h('h4', {}, `☁️ ${L(S.gTitle)}`),
        h('p', {}, c.cloudOn() ? `${L(S.gOn)}${when ? ` ${t(S.gLast, { t: when })}` : ''}` : L(S.gOff)),
        h('div', { class: 'row' },
          c.cloudOn()
            ? act(L(S.gNow), async () => { const ok = await c.cloudSaveNow(); if (ok) backedUp(); toast(L(ok ? S.gSaved : S.gFail), 3500); main(); }, 'btn small primary')
            : act(L(S.gEnable), async () => { const ok = await c.enableCloud(); if (ok) backedUp(); toast(L(ok ? S.gSaved : S.gFail), 3500); main(); }, 'btn small primary'),
          act(L(S.gLoad), async () => { const b = await c.cloudLoad(); if (b) preview(b); else toast(L(S.gNone), 3500); }),
          c.cloudOn() ? act(L(S.gStop), async () => { c.disableCloud(); main(); }, 'btn small ghost') : null),
        h('small', {}, L(S.gPrivacy)));
      box.classList.remove('hidden');
      refit();
    });
    return box;
  };

  const saveFile = () => {
    if (isNative()) {
      // Android app: no Downloads link in a WebView; hand the file to the share sheet instead
      const json = JSON.stringify(exportBackup(exportIds()), null, 1);
      void shareBackupNative(backupFileName(), json).then((ok) => { if (ok) backedUp(); else codeView(); });
      return;
    }
    try {
      const file = fileOf();
      const url = URL.createObjectURL(file);
      const a = h('a', { href: url, download: file.name, style: { display: 'none' } });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      backedUp();
      toast(L(S.saved), 3500);
    } catch { codeView(); }
  };
  const sendFile = () => {
    try { navigator.share({ files: [fileOf()], title: backupFileName() }).then(backedUp, () => {}); } catch { /* the user can still save the file */ }
  };

  // ---------------------------------------------------------------- code
  const codeView = async () => {
    const ta = h('textarea', { class: 'code bk-code', readonly: true, rows: 4, 'aria-label': L(S.codeTitle), spellcheck: 'false' }) as HTMLTextAreaElement;
    ta.value = '…';
    const copy = h('button', { class: 'btn primary bk-focus', onclick: () => copyCode() }, `📋 ${L(S.copy)}`);
    const copyCode = () => {
      const fallback = () => { ta.focus(); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* */ } if (ok) backedUp(); toast(L(ok ? S.copied : S.copyFail), 3000); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ta.value).then(() => { backedUp(); toast(L(S.copied), 3000); }, fallback);
      else fallback();
    };
    show(
      h('h3', {}, `🔤 ${L(S.codeTitle)}`),
      h('p', { class: 'bk-intro' }, L(S.codeHelp)),
      ta,
      h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => main() }, L(S.back)), copy),
    );
    ta.addEventListener('focus', () => ta.select());
    try { ta.value = await encodeBackupCode(exportBackup(exportIds())); } catch { ta.value = ''; }
  };

  // ---------------------------------------------------------------- restore
  const restoreView = (errMsg = '') => {
    const err = h('p', { class: 'bk-err', role: 'alert' }, errMsg);
    const input = h('input', { type: 'file', accept: 'application/json,.json,text/plain', class: 'bk-file', 'aria-hidden': 'true', tabindex: '-1' }) as HTMLInputElement;
    const ta = h('textarea', { class: 'code bk-paste', rows: 3, placeholder: L(S.paste), 'aria-label': L(S.paste), spellcheck: 'false', autocomplete: 'off' }) as HTMLTextAreaElement;
    const fail = (e: BackupError) => { err.textContent = t(S.err[e]); refit(); };
    input.addEventListener('change', async () => {
      const f = input.files?.[0];
      input.value = '';
      if (!f) return;
      if (f.size > BACKUP_MAX_BYTES) return fail('tooBig');
      let text = '';
      try { text = await f.text(); } catch { return fail('notJson'); }
      // a text file holding a code works too
      if (!text.trim().startsWith('{')) {
        const d = await decodeBackupCode(text);
        if (!d.ok) return fail(d.error);
        text = d.text;
      }
      const r = readBackup(text);
      if (r.ok) preview(r.backup); else fail(r.error);
    });
    const readCode = async () => {
      err.textContent = L(S.reading);
      const d = await decodeBackupCode(ta.value);
      if (!d.ok) return fail(d.error);
      const r = readBackup(d.text);
      if (r.ok) preview(r.backup); else fail(r.error);
    };
    show(
      h('h3', {}, uic('restore'), L(S.restore)),
      h('p', { class: 'bk-intro' }, L(S.restoreHelp)),
      h('div', { class: 'bk-pick' },
        h('button', { class: 'btn primary bk-focus', onclick: () => input.click() }, `📂 ${L(S.pickFile)}`), input,
        ta),
      err,
      h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => main() }, L(S.back)),
        h('button', { class: 'btn', onclick: () => readCode() }, `🔤 ${L(S.readCode)}`)),
    );
  };

  // ---------------------------------------------------------------- preview + apply
  const preview = (b: ParsedBackup) => {
    const date = b.created && !isNaN(Date.parse(b.created)) ? new Date(b.created).toLocaleDateString(LOCALE[getLang()]) : '';
    const list = h('div', { class: 'bk-players' }, ...b.players.map((p) =>
      h('div', { class: 'bk-player' },
        h('span', { class: 'pmascot', html: chispaSVG(40, 'happy', { color: COLORS[p.data.look.color] ?? COLORS.orange, hat: p.data.look.hat }) }),
        h('span', { class: 'pname' }, p.name || L(S.noName)),
        h('span', { class: 'pstars' }, `⭐ ${p.stars}`),
        p.badges ? h('span', { class: 'pbadges', title: L(S.badges) }, `🏅 ${p.badges}`) : null)));
    const apply = (mode: 'replace' | 'merge') => {
      applyBackup(b, mode);
      restored = true;
      show(
        h('h3', {}, `🎉 ${L(S.doneTitle)}`),
        h('p', { class: 'bk-done' }, t(S.done, { n: playersLabel(b.players.length) })),
        h('div', { class: 'row end' }, h('button', { class: 'btn primary big bk-focus', onclick: () => close() }, `▶ ${L(S.go)}`)),
      );
    };
    show(
      h('h3', {}, `📦 ${L(S.found)}`),
      h('p', { class: 'bk-meta' }, [date ? `${L(S.from)} ${date}` : '', playersLabel(b.players.length)].filter(Boolean).join(' · ')),
      list,
      h('p', { class: 'bk-how' }, L(S.how)),
      h('div', { class: 'bk-actions two' },
        h('button', { class: 'btn primary bk-focus', onclick: () => apply('merge') }, `➕ ${L(S.merge)}`),
        h('button', { class: 'btn danger', onclick: async () => {
          const names = listPlayers().map((p) => p.name || L(S.noName)).join(', ');
          // the confirmation opens on top of this dialog, which stays as it is underneath
          if (await confirmBox(t(S.confirmReplace, { names }), L(S.yesReplace), L(S.back))) apply('replace');
        } }, `♻️ ${L(S.replace)}`)),
      h('div', { class: 'row end bk-back' }, h('button', { class: 'btn ghost', onclick: () => restoreView() }, L(S.back))),
    );
  };

  main();
}
