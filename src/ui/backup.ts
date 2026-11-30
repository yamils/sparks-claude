import { L } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { COLORS } from '../shop';
import {
  BACKUP_MAX_BYTES, applyBackup, backupFileName, decodeBackupCode, encodeBackupCode, exportBackup, listPlayers, readBackup,
  type BackupError, type ParsedBackup,
} from '../storage';
import { confirmBox, h, modal, toast } from './dom';
import { fitPanel } from './fit';
import { isNative, shareBackupNative } from '../native';
import './backup.css';

/**
 * Backup of player progress, for families: a file or a text code that stays on the device until
 * the family decides where to keep it (Downloads, Drive, a chat with themselves...). The game
 * never sends anything anywhere.
 */
const S = {
  title: { es: 'Copia de seguridad', en: 'Backup' },
  intro: {
    es: 'Guardá las estrellas, medallas y cosas de la tienda por si se borran los datos del navegador o cambiás de dispositivo. La copia queda en tu dispositivo; vos elegís dónde guardarla.',
    en: 'Keep stars, badges and shop items safe in case the browser data is cleared or you change devices. The backup stays on your device; you choose where to keep it.',
  },
  what: { es: 'Qué guardar:', en: 'What to save:' },
  all: { es: 'Todos', en: 'Everyone' },
  noName: { es: 'Sin nombre', en: 'No name' },
  saveFile: { es: 'Guardar copia', en: 'Save backup' },
  sendFile: { es: 'Enviar copia', en: 'Send backup' },
  copyCode: { es: 'Copiar código', en: 'Copy code' },
  restore: { es: 'Recuperar copia', en: 'Restore backup' },
  close: { es: 'Cerrar', en: 'Close' },
  back: { es: 'Volver', en: 'Back' },
  saved: { es: 'Copia guardada (mirá en Descargas)', en: 'Backup saved (check Downloads)' },
  codeTitle: { es: 'Código de la copia', en: 'Backup code' },
  codeHelp: { es: 'Copialo y pegalo en una nota o en un mensaje para vos. Para recuperarlo, pegalo en «Recuperar copia».', en: 'Copy it and paste it into a note or a message to yourself. To restore it, paste it in “Restore backup”.' },
  copy: { es: 'Copiar', en: 'Copy' },
  copied: { es: '¡Código copiado!', en: 'Code copied!' },
  copyFail: { es: 'Mantené apretado el código para copiarlo', en: 'Press and hold the code to copy it' },
  restoreHelp: { es: 'Elegí el archivo de la copia o pegá el código.', en: 'Pick the backup file or paste the code.' },
  pickFile: { es: 'Elegir archivo', en: 'Choose file' },
  paste: { es: 'Pegá el código acá', en: 'Paste the code here' },
  readCode: { es: 'Leer código', en: 'Read code' },
  found: { es: 'Encontramos esta copia', en: 'We found this backup' },
  from: { es: 'Del', en: 'From' },
  players1: { es: '1 jugador', en: '1 player' },
  playersN: { es: '{n} jugadores', en: '{n} players' },
  badges: { es: 'medallas', en: 'badges' },
  how: { es: '¿Qué hacemos?', en: 'What should we do?' },
  merge: { es: 'Sumar a los de acá', en: 'Add to the ones here' },
  replace: { es: 'Reemplazar todo', en: 'Replace everything' },
  confirmReplace: {
    es: 'Se van a borrar los jugadores de este dispositivo ({names}) y en su lugar quedan los de la copia. ¿Seguimos?',
    en: 'The players on this device ({names}) will be removed and the ones in the backup will take their place. Go ahead?',
  },
  yesReplace: { es: 'Sí, reemplazar', en: 'Yes, replace' },
  doneTitle: { es: '¡Listo!', en: 'All done!' },
  done: { es: 'Recuperamos {n}. Ya pueden seguir jugando donde lo dejaron.', en: 'We restored {n}. You can keep playing where you left off.' },
  go: { es: 'Seguir jugando', en: 'Keep playing' },
  reading: { es: 'Leyendo…', en: 'Reading…' },
  err: {
    empty: { es: 'No hay nada para leer. Elegí un archivo o pegá un código.', en: 'There’s nothing to read. Pick a file or paste a code.' },
    tooBig: { es: 'Eso es demasiado grande para ser una copia del Taller.', en: 'That’s too big to be a Spark’s Workshop backup.' },
    notJson: { es: 'Eso no parece una copia del Taller de Chispa. Revisá que sea el archivo o código correcto (completo).', en: 'That doesn’t look like a Spark’s Workshop backup. Check that it’s the right file or code, and that it’s complete.' },
    foreign: { es: 'Eso no parece una copia del Taller de Chispa. Revisá que sea el archivo o código correcto (completo).', en: 'That doesn’t look like a Spark’s Workshop backup. Check that it’s the right file or code, and that it’s complete.' },
    newer: { es: 'Esta copia es de una versión más nueva del juego. Actualizá el juego y probá otra vez.', en: 'This backup comes from a newer version of the game. Update the game and try again.' },
    noPlayers: { es: 'La copia no tiene jugadores para recuperar.', en: 'The backup has no players to restore.' },
  } as Record<BackupError, { es: string; en: string }>,
};
const t = (s: { es: string; en: string }, vars: Record<string, string | number> = {}) =>
  L(s).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
const playersLabel = (n: number) => (n === 1 ? t(S.players1) : t(S.playersN, { n }));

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
      h('h3', {}, `💾 ${L(S.title)}`),
      h('p', { class: 'bk-intro' }, L(S.intro)),
      seg,
      h('div', { class: 'bk-actions' },
        h('button', { class: 'btn primary', onclick: () => saveFile() }, `💾 ${L(S.saveFile)}`),
        canShareFiles() ? h('button', { class: 'btn', onclick: () => sendFile() }, `📤 ${L(S.sendFile)}`) : null,
        h('button', { class: 'btn', onclick: () => codeView() }, `🔤 ${L(S.copyCode)}`),
        h('button', { class: 'btn bk-restore', onclick: () => restoreView() }, `📥 ${L(S.restore)}`)),
    );
  };

  const saveFile = () => {
    if (isNative()) {
      // Android app: no Downloads link in a WebView; hand the file to the share sheet instead
      const json = JSON.stringify(exportBackup(exportIds()), null, 1);
      void shareBackupNative(backupFileName(), json).then((ok) => { if (!ok) codeView(); });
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
      toast(L(S.saved), 3500);
    } catch { codeView(); }
  };
  const sendFile = () => {
    try { navigator.share({ files: [fileOf()], title: backupFileName() }).catch(() => {}); } catch { /* the user can still save the file */ }
  };

  // ---------------------------------------------------------------- code
  const codeView = async () => {
    const ta = h('textarea', { class: 'code bk-code', readonly: true, rows: 4, 'aria-label': L(S.codeTitle), spellcheck: 'false' }) as HTMLTextAreaElement;
    ta.value = '…';
    const copy = h('button', { class: 'btn primary bk-focus', onclick: () => copyCode() }, `📋 ${L(S.copy)}`);
    const copyCode = () => {
      const fallback = () => { ta.focus(); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* */ } toast(L(ok ? S.copied : S.copyFail), 3000); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ta.value).then(() => toast(L(S.copied), 3000), fallback);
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
      h('h3', {}, `📥 ${L(S.restore)}`),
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
    const date = b.created && !isNaN(Date.parse(b.created)) ? new Date(b.created).toLocaleDateString(L({ es: 'es-AR', en: 'en-GB' })) : '';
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
