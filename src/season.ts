/**
 * The holiday season: from December 1 to January 6 (Reyes) the game dresses up on its own: snow
 * falls on the boards, Chispa wears a Christmas hat (unless the player chose another one) and three
 * special levels show up on the worlds screen. Nothing to switch on or off; it ends by itself.
 * `?fiestas=1` (or `0`) forces it on (off) for this session: tests and screenshots.
 */
export function holidaySeason(d = new Date()): boolean {
  try {
    const q = new URLSearchParams(location.search).get('fiestas');
    if (q === '1' || q === '0') sessionStorage.setItem('taller.fiestas', q);
    const forced = sessionStorage.getItem('taller.fiestas');
    if (forced === '1') return true;
    if (forced === '0') return false;
  } catch { /* no storage: by the date */ }
  const m = d.getMonth(), day = d.getDate();
  return m === 11 || (m === 0 && day <= 6);
}
