// Colour helpers shared by the painted backgrounds and the low-poly solids.
function rgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** a → b by t (0 = a, 1 = b) */
export function mix(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b);
  const f = (i: number) => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0');
  return `#${f(0)}${f(1)}${f(2)}`;
}
export function alpha(h: string, a: number) {
  const [r, g, b] = rgb(h);
  return `rgba(${r},${g},${b},${a})`;
}
