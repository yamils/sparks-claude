/** a light card colour: its text goes dark (ink) so it can be read (WCAG contrast), a dark one keeps white */
export function inkOn(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const lin = (i: number) => { const c = parseInt(m[1].slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
  // white reaches 4.5:1 only below ~0.18; above that, ink reads better
  return L > 0.18;
}
