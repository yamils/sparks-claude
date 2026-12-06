/**
 * Running inside the Android or iOS app (Capacitor) instead of a browser.
 *
 * Capacitor's native bridge defines window.Capacitor before the game's scripts run, so this check
 * needs no import: the Capacitor plugins are only loaded (lazily) by the code paths that use them
 * inside the app, and the web version never downloads them.
 */
export const isNative = (): boolean => {
  try { return typeof window !== 'undefined' && !!(window as any).Capacitor?.isNativePlatform?.(); } catch { return false; }
};

/** which app: 'android', 'ios' or 'web' (Play Games and the Back button exist only on Android) */
export const nativePlatform = (): 'android' | 'ios' | 'web' => {
  try { return isNative() ? ((window as any).Capacitor.getPlatform?.() === 'ios' ? 'ios' : 'android') : 'web'; } catch { return 'web'; }
};

/**
 * Android app: writes the backup file to the app's own cache folder and opens the Android share
 * sheet, where the family picks where it goes (Files/Downloads, Drive, a chat with themselves...).
 * Nothing is sent anywhere unless they choose it. Resolves false if it could not be done (the
 * caller then shows the text code instead); closing the share sheet without choosing counts as done.
 */
export async function shareBackupNative(fileName: string, json: string): Promise<boolean> {
  try {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: fileName, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try { await Share.share({ title: fileName, files: [uri], dialogTitle: fileName }); } catch (e) {
      // the family closed the share sheet: not an error
      if (!/cancel/i.test(String((e as Error)?.message ?? e))) return false;
    }
    return true;
  } catch { return false; }
}

/**
 * Android app: hands a picture (the invention postcard) to the Android share sheet, where the family
 * picks where it goes (Gallery/Files, a chat...). The file is written to the app's cache folder only
 * for that moment and removed afterwards. Resolves false if it could not be done.
 */
export async function shareImageNative(fileName: string, blob: Blob): Promise<boolean> {
  try {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const data = await new Promise<string>((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).replace(/^data:[^,]*,/, ''));
      r.onerror = () => rej(r.error);
      r.readAsDataURL(blob);
    });
    const { uri } = await Filesystem.writeFile({ path: fileName, data, directory: Directory.Cache });
    let ok = true;
    try { await Share.share({ title: fileName, files: [uri], dialogTitle: fileName }); } catch (e) {
      if (!/cancel/i.test(String((e as Error)?.message ?? e))) ok = false;
    }
    try { await Filesystem.deleteFile({ path: fileName, directory: Directory.Cache }); } catch { /* already gone */ }
    return ok;
  } catch { return false; }
}
