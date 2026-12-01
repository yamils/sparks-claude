import { isNative } from '../native';
import { adultGate } from './gate';
import { toast } from './dom';
import { tx } from './extraText';

/**
 * Sharing outside the game (a win picture, a level link). The game is for kids, so every share
 * goes through the adult gate first (Google Play "Designed for Families"); then the device's own
 * share sheet does the rest: the game never talks to a social network itself and nothing is
 * uploaded anywhere by us. Without a share sheet the picture is saved and the text copied.
 */
export async function shareOut(o: { title: string; text: string; url?: string; file?: File }): Promise<boolean> {
  if (!(await adultGate())) return false;
  const text = o.url ? `${o.text} ${o.url}` : o.text;
  if (isNative()) {
    try {
      const { Share } = await import('@capacitor/share');
      if (o.file) {
        const { shareImageNative } = await import('../native');
        return await shareImageNative(o.file.name, o.file);
      }
      await Share.share({ title: o.title, text: o.text, url: o.url, dialogTitle: o.title });
      return true;
    } catch (e) { return /cancel/i.test(String((e as Error)?.message ?? e)); }
  }
  const data: ShareData = { title: o.title, text: o.text, url: o.url };
  if (o.file && navigator.canShare?.({ files: [o.file] })) data.files = [o.file];
  if (navigator.share && (!o.file || data.files) && (navigator.canShare?.(data) ?? true)) {
    try { await navigator.share(data); return true; } catch (e) { if ((e as Error)?.name === 'AbortError') return false; }
  }
  // no share sheet: save the picture (if any) and copy the text, so it can be pasted anywhere
  if (o.file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(o.file); a.download = o.file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  try { await navigator.clipboard.writeText(text); toast(o.file ? `${tx('shareSaved')} ${tx('shareCopied')}` : tx('shareCopied'), 4000); }
  catch { if (o.file) toast(tx('shareSaved'), 3500); }
  return true;
}
