// Small phones: every screen is designed (and tested, see e2e/playwright.config.ts) for landscape
// screens of at least 740×360 CSS px. Smaller phones, or the browser's own bars eating the height,
// would cut buttons off. On those, the page is laid out at the smallest tested size and the browser
// scales it down to the screen (the viewport meta's width), so everything fits, just a bit smaller.
// The board itself already scales to whatever space it gets.

export const MIN_W = 740;
export const MIN_H = 360;

const DEVICE = 'width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no';

/** The layout width to use for a landscape window of w×h real CSS px, or 0 to use the device width. */
export function layoutWidth(w: number, h: number): number {
  if (w <= 0 || h <= 0 || w < h) return 0;
  const need = Math.ceil(Math.max(MIN_W, MIN_H * (w / h)));
  return need > w + 1 ? need : 0;
}

export function initViewport() {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  // only phones and tablets: desktop browsers ignore the viewport meta anyway
  if (!meta || !matchMedia('(pointer: coarse)').matches) return;
  let applied = 0;
  const update = () => {
    // the real window in device CSS px: the screen's long or short side, and the window's shape
    // (which stays the same whatever layout width is in use)
    const landscape = innerWidth > innerHeight;
    const realW = landscape ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    const realH = realW * (innerHeight / innerWidth);
    const want = layoutWidth(realW, realH);
    // ignore tiny changes (the address bar sliding) so the page doesn't keep re-laying out
    if (want === applied || (want && applied && Math.abs(want - applied) < 12)) return;
    applied = want;
    meta.content = want ? `width=${want}, user-scalable=no, viewport-fit=cover` : DEVICE;
    document.documentElement.classList.toggle('scaled', !!want);
  };
  update();
  addEventListener('resize', update);
  addEventListener('orientationchange', () => setTimeout(update, 250));
}
