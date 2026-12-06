/**
 * Chispa, the mascot, as an inline SVG string for the UI. Kept apart from the canvas art
 * (render/art.ts, render/characters.ts) so the menus can show Chispa without loading the
 * physics engine or the board renderer (smaller first download).
 */
// ------------------------------------------------------------------ Chispa (SVG)

/** Chispa's current look (body color + accessory), set from the player's saved choice. */
export const chispaLook = { color: '#ff8c42', hat: 'none' };

/**
 * Where Chispa is right now. Off Earth (a level or challenge with another gravity) Chispa wears the
 * space suit: white suit, oxygen pack and the glass helmet. `owner` is the board that set it, so a
 * board being closed never undoes what the next one set.
 */
export const chispaScene: { astro: boolean; owner: unknown } = { astro: false, owner: null };

/** Chispa's face. 'happy' and 'wow' are the classics; the others add a bit of acting. */
export type ChispaMood = 'happy' | 'wow' | 'wink' | 'think' | 'oops' | 'sleep' | 'dizzy';

/** a hex colour multiplied toward black (k < 1) or mixed toward white (k > 1) */
function tone(hex: string, k: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)));
  return `#${ch.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

const S = '#2d2347'; // ink, for the SVG strings
const BOLT = 'M57 0 H69 L62.5 8 H70 L52 24 L57 12 H50 Z';
/**
 * The drawing's frame. The bolt starts at y = 0 and its ink outline (and the wizard hat's tip) go a
 * few units above it, so the frame starts at y = -5: Chispa is whole everywhere, also where the SVG
 * becomes a picture (the postcard, the video's closing card) or sits in a box that clips.
 */
export const CHISPA_VIEWBOX = '0 -5 120 135';
const BODY = 'M60 80 C80 80 89 92 88 104 C87 114 77 119 60 119 C43 119 33 114 32 104 C31 92 40 80 60 80 Z';
const HEAD = 'x="24" y="28" width="72" height="56" rx="26"';
const star5 = (x: number, y: number, r: number) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr2 = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr2).toFixed(1)} ${(y + Math.sin(a) * rr2).toFixed(1)} `;
  }
  return `${d}Z`;
};
const glint = (x: number, y: number, rx: number, ry: number, a = -30, o = 0.7) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${a} ${x} ${y})"/>`;

/** Accessories, drawn over Chispa's head (drawing coordinates 0..120 × 0..130, head top at y≈28). */
const HATS: Record<string, string> = {
  none: '',
  // the holiday season's hat (src/season.ts): red, with a fluffy white brim and pompom, flopping to the side
  santa: `<path d="M30 40 C32 20 48 10 64 12 C80 14 92 22 100 34 L106 48 L94 44 C88 36 86 36 86 40 Z" fill="#ef476f" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<path d="M76 15 C88 19 96 26 101 35 L94 38 C90 30 85 24 76 15 Z" fill="#c9365a"/>
<rect x="26" y="35" width="66" height="13" rx="6.5" fill="#fff" stroke="${S}" stroke-width="3.5"/>
<path d="M33 41 h52" stroke="#e3e6f0" stroke-width="3" stroke-linecap="round"/>
<circle cx="105" cy="50" r="8" fill="#fff" stroke="${S}" stroke-width="3.5"/>${glint(46, 24, 6, 2.6, -35)}`,
  cap: `<path d="M30 39 C30 21 44 15 60 15 C76 15 90 21 90 39 Z" fill="#ef476f"/>
<path d="M76 18 C86 23 90 30 90 39 L80 39 C80 31 79 24 76 18 Z" fill="#c9365a"/>
<path d="M30 39 C30 21 44 15 60 15 C76 15 90 21 90 39 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<path d="M60 16 Q57 27 59 38" stroke="${S}" stroke-width="2" fill="none" opacity=".45"/>
<path d="M80 37 Q104 33 114 41 Q104 48 82 45 Z" fill="#d63a60" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="60" cy="15" r="4" fill="#ffd166" stroke="${S}" stroke-width="2.5"/>${glint(42, 25, 6, 2.6, -35)}`,
  goggles: `<path d="M24 45 Q60 21 96 45" stroke="${S}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M24 45 Q60 21 96 45" stroke="#5b5f97" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="44" cy="32" r="11" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/><circle cx="76" cy="32" r="11" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/>
<circle cx="44" cy="32" r="6.8" fill="#4cc9f0" stroke="${S}" stroke-width="2.2"/><circle cx="76" cy="32" r="6.8" fill="#4cc9f0" stroke="${S}" stroke-width="2.2"/>
<path d="M47 35.5 A5 5 0 0 0 49.5 31 M79 35.5 A5 5 0 0 0 81.5 31" stroke="#2a8fb8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<circle cx="41.5" cy="29.5" r="2.4" fill="#fff"/><circle cx="73.5" cy="29.5" r="2.4" fill="#fff"/>
<rect x="55" y="29" width="10" height="5" rx="2.5" fill="#5b5f97" stroke="${S}" stroke-width="2"/>`,
  bow: `<path d="M84 27 C76 15 66 18 68 28 C66 39 76 40 84 27 Z" fill="#ff6fae" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M84 27 C92 15 102 18 100 28 C102 39 92 40 84 27 Z" fill="#ff6fae" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M72 29 Q76 33 80 30 M96 29 Q92 33 88 30" stroke="#d9488a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="84" cy="27.5" r="5" fill="#e0558f" stroke="${S}" stroke-width="2.8"/>${glint(71, 23, 3, 1.6, -40, 0.75)}`,
  helmet: `<rect x="31" y="83" width="58" height="10" rx="5" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/>
<rect x="36" y="85" width="22" height="3" rx="1.5" fill="#fff" opacity=".7"/>
<circle cx="60" cy="52" r="44" fill="#bde0fe" fill-opacity=".14" stroke="${S}" stroke-width="4"/>
<path d="M27 40 Q35 20 55 13" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".85"/>
<circle cx="25" cy="50" r="2.6" fill="#fff" opacity=".85"/>
<path d="M88 78 Q99 66 101 52" stroke="#7fb2d9" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".55"/>`,
  propeller: `<path d="M57.5 5 h5 v13 h-5 z" fill="#8d99ae" stroke="${S}" stroke-width="2"/>
<path d="M31 40 C31 22 45 17 60 17 C75 17 89 22 89 40 Z" fill="#2ec4b6"/>
<path d="M45 19.5 Q40.5 29 41.5 40 M75 19.5 Q79.5 29 78.5 40" stroke="#ffd166" stroke-width="5" fill="none"/>
<path d="M77 20 C85 25 89 31 89 40 L83 40 C83 32 81 26 77 20 Z" fill="#1f9e92" opacity=".8"/>
<path d="M31 40 C31 22 45 17 60 17 C75 17 89 22 89 40 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="46.5" cy="6" rx="13" ry="4.2" fill="#ffd166" stroke="${S}" stroke-width="2.6"/>
<ellipse cx="73.5" cy="6" rx="13" ry="4.2" fill="#ef476f" stroke="${S}" stroke-width="2.6"/>
<circle cx="60" cy="6" r="3.6" fill="#fff" stroke="${S}" stroke-width="2.2"/>${glint(41, 27, 5, 2.4, -40)}`,
  wizard: `<path d="M29 39 L55 3 Q60 -2 64 4 L91 39 Z" fill="#8e7dff"/>
<path d="M64 4 L91 39 L78 39 L60 9 Z" fill="#6c5ce0"/>
<path d="M29 39 L55 3 Q60 -2 64 4 L91 39 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<path d="${star5(51, 25, 6.5)}" fill="#ffd166" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="68" cy="29" r="2.4" fill="#ffd166"/><circle cx="61" cy="14" r="1.9" fill="#ffd166"/>
<ellipse cx="60" cy="39" rx="37" ry="5.5" fill="#6c5ce0" stroke="${S}" stroke-width="3.5"/>`,
  headphones: `<path d="M18 58 C18 12 102 12 102 58" stroke="${S}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M18 58 C18 12 102 12 102 58" stroke="#ef476f" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M30 30 Q42 20 56 19" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
<rect x="9" y="44" width="17" height="27" rx="8" fill="#ef476f" stroke="${S}" stroke-width="3.5"/>
<rect x="94" y="44" width="17" height="27" rx="8" fill="#ef476f" stroke="${S}" stroke-width="3.5"/>
<rect x="19" y="48" width="8" height="19" rx="4" fill="#5b5f97" stroke="${S}" stroke-width="2.5"/>
<rect x="93" y="48" width="8" height="19" rx="4" fill="#5b5f97" stroke="${S}" stroke-width="2.5"/>
<rect x="12.5" y="48" width="3" height="10" rx="1.5" fill="#fff" opacity=".7"/>`,
  crown: `<path d="M36 38 L33 15 L47 26 L60 9 L73 26 L87 15 L84 38 Z" fill="#ffd166"/>
<path d="M73 26 L87 15 L84 38 L76 38 Z" fill="#f0a92e"/>
<path d="M36 38 L33 15 L47 26 L60 9 L73 26 L87 15 L84 38 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<rect x="33" y="31" width="54" height="9" rx="4" fill="#f4b93a" stroke="${S}" stroke-width="3"/>
<circle cx="33" cy="15" r="3.2" fill="#ffd166" stroke="${S}" stroke-width="2.2"/><circle cx="60" cy="9" r="3.4" fill="#ffd166" stroke="${S}" stroke-width="2.2"/><circle cx="87" cy="15" r="3.2" fill="#ffd166" stroke="${S}" stroke-width="2.2"/>
<circle cx="60" cy="35.5" r="3.6" fill="#ef476f" stroke="${S}" stroke-width="1.8"/><circle cx="46" cy="35.5" r="2.6" fill="#2ec4b6" stroke="${S}" stroke-width="1.6"/><circle cx="74" cy="35.5" r="2.6" fill="#2ec4b6" stroke="${S}" stroke-width="1.6"/>
${glint(43, 26, 2.2, 4, 20, 0.8)}`,
  idea: `<g stroke="#ffb703" stroke-width="3" stroke-linecap="round"><path d="M76 4 l-4 -3"/><path d="M104 4 l4 -3"/><path d="M73 17 h-5"/><path d="M107 17 h5"/></g>
<circle cx="90" cy="15" r="11" fill="#fff3b0" stroke="${S}" stroke-width="3.2"/>
<path d="M86 20 Q86 13 90 12 Q94 13 94 20" stroke="#f0a92e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<rect x="84.5" y="24.5" width="11" height="8" rx="2.5" fill="#8d99ae" stroke="${S}" stroke-width="2.6"/>
<path d="M85 28.5 h10" stroke="${S}" stroke-width="1.6"/>${glint(85.5, 10.5, 3.2, 1.8, -40, 0.85)}`,
  miner: `<path d="M53 20 L36 0 L84 0 L67 20 Z" fill="#fff8b0" opacity=".5"/>
<path d="M28 40 C28 20 43 14 60 14 C77 14 92 20 92 40 Z" fill="#ffd166"/>
<path d="M76 17 C86 22 92 29 92 40 L83 40 C83 31 81 23 76 17 Z" fill="#f0a92e"/>
<path d="M28 40 C28 20 43 14 60 14 C77 14 92 20 92 40 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<rect x="21" y="36" width="78" height="8.5" rx="4.2" fill="#f4a261" stroke="${S}" stroke-width="3.5"/>
<rect x="49" y="17" width="22" height="15" rx="5" fill="#8d99ae" stroke="${S}" stroke-width="3"/>
<circle cx="60" cy="24.5" r="5.5" fill="#fff8b0" stroke="${S}" stroke-width="2.5"/><circle cx="58.3" cy="22.8" r="1.6" fill="#fff"/>
${glint(37, 27, 5, 2.4, -45)}`,
};

/** eyes + brows (inside the blinking group) and mouth for each mood */
function face(mood: ChispaMood) {
  const oval = (x: number, y: number, rx: number, ry: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${S}"/><circle cx="${x - rx * 0.32}" cy="${y - ry * 0.36}" r="${rx * 0.42}" fill="#fff"/><circle cx="${x + rx * 0.32}" cy="${y + ry * 0.42}" r="${rx * 0.19}" fill="#fff"/>`;
  const arch = (x: number) => `<path d="M${x - 7} 57 Q${x} 48 ${x + 7} 57" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const line = (d: string, w = 3.4) => `<path d="${d}" stroke="${S}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const smile = `<path d="M51.5 64.5 Q60 76.5 68.5 64.5 Z" fill="${S}" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/><path d="M56 70 Q60 67.4 64 70 Q60 72 56 70 Z" fill="#ff7a93"/>`;
  switch (mood) {
    case 'wow':
      return {
        eyes: oval(46.5, 55, 8.6, 10.6) + oval(73.5, 55, 8.6, 10.6),
        brows: line('M38 42 Q45 37.5 52 40.5', 3) + line('M68 40.5 Q75 37.5 82 42', 3),
        mouth: `<ellipse cx="60" cy="69.5" rx="5.2" ry="6.2" fill="${S}"/><ellipse cx="60" cy="72.6" rx="3" ry="1.7" fill="#ff7a93"/>`,
      };
    case 'wink':
      return { eyes: oval(47, 55, 7.5, 9.5) + arch(73), brows: '', mouth: line('M51.5 66 Q60 74 68.5 66') + `<path d="M62 69.5 Q65 74.5 67.5 69" fill="#ff7a93" stroke="${S}" stroke-width="2"/>` };
    case 'think':
      return {
        eyes: oval(49, 53, 7.2, 9.2) + oval(75, 53, 7.2, 9.2),
        brows: line('M40 44 L53 43', 3) + line('M66 41.5 Q73 37.5 81 41', 3),
        mouth: line('M54 69 Q60 66.5 66 68.5', 3.2),
      };
    case 'oops':
      return {
        eyes: oval(47, 56, 7.2, 9) + oval(73, 56, 7.2, 9),
        brows: line('M39 45 L52 41.5', 3) + line('M68 41.5 L81 45', 3),
        mouth: line('M51 69 Q55.5 65.5 60 69 Q64.5 72.5 69 69', 3.2),
      };
    case 'sleep':
      // eyes shut, a small round mouth breathing
      return {
        eyes: line('M39.5 56 Q47 61.5 54.5 56', 3.6) + line('M65.5 56 Q73 61.5 80.5 56', 3.6),
        brows: '',
        mouth: `<ellipse class="ch-snore" cx="60" cy="69.5" rx="3.4" ry="3.9" fill="${S}"/>`,
      };
    case 'dizzy': {
      // spiral eyes and a wobbly mouth
      const spiral = (x: number) => line(`M${x} 55 m-1.5 0 a1.5 1.5 0 1 1 3 0 a3.5 3.5 0 1 1 -7 0 a5.5 5.5 0 1 1 11 0 a7.5 7.5 0 1 1 -15 0`, 2.6);
      return { eyes: spiral(47) + spiral(73), brows: '', mouth: line('M50 68 Q53.5 64.5 57 68 Q60.5 71.5 64 68 Q67.5 64.5 71 68', 3.2) };
    }
    default:
      return { eyes: oval(47, 55, 7.5, 9.5) + oval(73, 55, 7.5, 9.5), brows: '', mouth: smile };
  }
}

let chUid = 0;

/**
 * Chispa as an inline SVG string (drawn in 0..120 × 0..130, framed by CHISPA_VIEWBOX): antenna + bolt at the top, a big
 * round head (≈43 % of the height) with a cream screen-face, a round body with the
 * turquoise belt, big mitten hands. Classes animated by CSS: ch-eyes (blink),
 * ch-bolt (glow), ch-arm (wave).
 */
export function chispaSVG(size = 120, mood: ChispaMood = 'happy', look = chispaLook) {
  const col = look.color;
  const astro = chispaScene.astro && look === chispaLook;
  const dark = tone(col, 0.78);
  // the space suit: body, arms and hands in white, grey boots (the head keeps Chispa's colour)
  const suit = astro ? '#eef1f8' : col, suitDark = astro ? '#c3c9dc' : dark, boot = astro ? '#8d99ae' : tone(col, 0.62);
  const u = ++chUid;
  const f = face(mood);
  const hand = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="9" fill="${suitDark}"/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="7.4" fill="${suit}"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${S}" stroke-width="3.5"/>`;
  const arm = (d: string) => `<path d="${d}" stroke="${S}" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${suit}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  // oxygen pack behind the body, peeking out at the sides
  const pack = astro ? `<rect x="25" y="81" width="70" height="30" rx="9" fill="#c3c9dc" stroke="${S}" stroke-width="3.5"/><rect x="29" y="85" width="9" height="20" rx="4" fill="#ff8c42" stroke="${S}" stroke-width="2.2"/><rect x="82" y="85" width="9" height="20" rx="4" fill="#ff8c42" stroke="${S}" stroke-width="2.2"/>` : '';
  // a mission patch on the chest
  const patch = astro ? `<circle cx="74" cy="111" r="5" fill="#ff8c42" stroke="${S}" stroke-width="2"/><path d="M75 107.8 L72.3 111.4 H75 L73.6 114.6" stroke="#ffd166" stroke-width="1.7" fill="none" stroke-linejoin="round"/>` : '';
  return `<svg class="chispa" width="${size}" height="${size}" viewBox="${CHISPA_VIEWBOX}" aria-hidden="true">
<defs><clipPath id="chb${u}"><path d="${BODY}"/></clipPath><clipPath id="chh${u}"><rect ${HEAD}/></clipPath></defs>
<ellipse cx="60" cy="123.5" rx="31" ry="5" fill="${S}" opacity=".16"/>
<g class="ch-arm" transform="rotate(-25 90.5 94)">${arm('M82 95 L106 87')}${hand(107, 86)}</g>
${arm('M38 96 L25 107')}${hand(23, 108)}
<ellipse cx="47" cy="119" rx="10" ry="6" fill="${boot}" stroke="${S}" stroke-width="3.5"/><ellipse cx="73" cy="119" rx="10" ry="6" fill="${boot}" stroke="${S}" stroke-width="3.5"/>
${pack}<path d="${BODY}" fill="${suitDark}"/>
<g clip-path="url(#chb${u})"><path d="${BODY}" fill="${suit}" transform="translate(-4.5 -4)"/>
<rect x="20" y="96" width="80" height="9.5" fill="#2ec4b6"/><rect x="20" y="102.5" width="80" height="3" fill="#1f9e92"/>
<path d="M20 96 H100 M20 105.5 H100" stroke="${S}" stroke-width="2.6"/></g>
<path d="${BODY}" fill="none" stroke="${S}" stroke-width="4.5"/>
<rect x="54" y="94.5" width="12" height="12.5" rx="3.6" fill="#ffd166" stroke="${S}" stroke-width="2.6"/><rect x="57.5" y="98" width="5" height="5.5" rx="1.6" fill="#f0a92e"/>
${patch}
${glint(43, 88, 4, 2, -35, 0.55)}
<rect x="56.5" y="14" width="7" height="17" rx="3.5" fill="#c9cfe6" stroke="${S}" stroke-width="3"/>
<path d="${BOLT}" fill="${S}" stroke="${S}" stroke-width="5.5" stroke-linejoin="round"/>
<path class="ch-bolt" d="${BOLT}" fill="#ffd166" stroke="#ffb703" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M59.5 2.5 H64" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
<rect x="15.5" y="46" width="12" height="23" rx="5.5" fill="#2ec4b6" stroke="${S}" stroke-width="3.5"/><rect x="92.5" y="46" width="12" height="23" rx="5.5" fill="#2ec4b6" stroke="${S}" stroke-width="3.5"/>
<rect ${HEAD} fill="${dark}"/>
<g clip-path="url(#chh${u})"><rect ${HEAD} fill="${col}" transform="translate(-4.5 -4)"/></g>
<rect ${HEAD} fill="none" stroke="${S}" stroke-width="4.5"/>
${glint(36.5, 34.5, 6.5, 2.8, -38, 0.7)}
<rect x="32" y="38" width="56" height="40" rx="17" fill="#fff7e8" stroke="${S}" stroke-width="3.5"/>
<path d="M36.5 70 Q38 75 45 75.5" stroke="#efdcc0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<g class="ch-eyes">${f.eyes}</g>${f.brows}
<ellipse cx="38.5" cy="67.5" rx="4.6" ry="2.8" fill="#ff7ab8" opacity=".55"/><ellipse cx="81.5" cy="67.5" rx="4.6" ry="2.8" fill="#ff7ab8" opacity=".55"/>
${f.mouth}
${astro ? HATS.helmet : HATS[look.hat] ?? ''}
</svg>`;
}
