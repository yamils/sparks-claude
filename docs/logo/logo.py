"""Logo concepts for "El Taller de Yamil": text converted to paths (Baloo 2), pure SVG."""
import math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

INK, ORANGE, ORANGE_D, GOLD, TEAL, PAPER, WHITE = '#2d2347', '#ff8c42', '#e8702a', '#ffd166', '#2ec4b6', '#fff7e8', '#ffffff'
F = {w: TTFont(f'package/files/baloo-2-latin-{w}-normal.woff') for w in (700, 800)}


def text_path(txt, x, y, size, weight=800, track=0.0):
    """SVG path data for txt with its baseline at (x, y); returns (d, width)."""
    font = F[weight]
    gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
    upm = font['head'].unitsPerEm
    s = size / upm
    pen = SVGPathPen(gs)
    cx = x
    for ch in txt:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, cx, y)))
        cx += hmtx[g][0] * s + track * size
    return pen.getCommands(), cx - x - track * size


def glyph_w(txt, size, weight=800, track=0.0):
    return text_path(txt, 0, 0, size, weight, track)[1]


def bolt(cx, cy, s, fill=GOLD, sw=None):
    """a chunky lightning bolt centred on (cx, cy), height ~ 2s"""
    pts = [(0.15, -1), (-0.55, 0.12), (-0.02, 0.12), (-0.22, 1), (0.6, -0.22), (0.05, -0.22), (0.32, -1)]
    d = 'M' + ' L'.join(f'{cx + px * s:.1f},{cy + py * s:.1f}' for px, py in pts) + 'Z'
    sw = sw if sw is not None else s * 0.22
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{sw:.1f}" stroke-linejoin="round"/>'


def gear(cx, cy, r, teeth=10, depth=0.2, fill=ORANGE, sw=8):
    pts = []
    n = teeth * 4
    for i in range(n):
        a = (i / n) * 2 * math.pi - math.pi / 2
        k = i % 4
        rr = r if k in (0, 1) else r * (1 - depth)
        # nudge so the teeth are slightly narrower at the tip
        off = (math.pi / n) * (0.25 if k == 0 else -0.25 if k == 1 else 0)
        pts.append((cx + rr * math.cos(a + off), cy + rr * math.sin(a + off)))
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z'
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>'


def wrench_y(cx, top, h, fill=ORANGE, sw=8, outside=False, hole=True):
    """an open-end wrench standing up: its jaws are the arms of a Y"""
    R = h * 0.33          # head radius
    w = h * 0.095         # half width of the handle
    ws = h * 0.12         # half width of the slot
    cy = top + R          # head centre
    depth = R * 0.95      # slot depth from the top of the head
    sy = math.sqrt(R * R - w * w)
    ss = math.sqrt(R * R - ws * ws)
    slot_bottom = cy - ss + depth
    bottom = top + h
    d = (f'M{cx - ws:.1f},{cy - ss:.1f} L{cx - ws:.1f},{slot_bottom - ws:.1f} '
         f'A{ws:.1f},{ws:.1f} 0 0 0 {cx + ws:.1f},{slot_bottom - ws:.1f} L{cx + ws:.1f},{cy - ss:.1f} '
         f'A{R:.1f},{R:.1f} 0 0 1 {cx + w:.1f},{cy + sy:.1f} L{cx + w:.1f},{bottom - w:.1f} '
         f'A{w:.1f},{w:.1f} 0 0 1 {cx - w:.1f},{bottom - w:.1f} L{cx - w:.1f},{cy + sy:.1f} '
         f'A{R:.1f},{R:.1f} 0 0 1 {cx - ws:.1f},{cy - ss:.1f} Z')
    dot = f'<circle cx="{cx}" cy="{bottom - w * 2.2:.1f}" r="{w * 0.45:.1f}" fill="{INK}"/>' if hole else ''
    if outside:  # the outline only grows outwards, like the letters' outline
        return (f'<path d="{d}" fill="{INK}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="{fill}"/>' + dot), R
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"/>' + dot, R


def glyph_top(ch, size, weight=800):
    font = F[weight]
    g = font.getBestCmap()[ord(ch)]
    gs = font.getGlyphSet()
    from fontTools.pens.boundsPen import BoundsPen
    bp = BoundsPen(gs); gs[g].draw(bp)
    return bp.bounds[3] * size / font['head'].unitsPerEm


def fit_track(txt, width, size, weight=800):
    """letter spacing (in em) that makes txt exactly `width` wide"""
    base = glyph_w(txt, size, weight)
    return (width - base) / (size * (len(txt) - 1))


def fit_size(txt, width, track=0.12, weight=800):
    """font size that makes txt (with a fixed, comfortable tracking) exactly `width` wide"""
    return width / glyph_w(txt, 1, weight, track)


def title_word(txt, x, y, size, fill=WHITE, shadow=ORANGE, sw=None, track=0.0):
    """the in-game title look: fill, thick ink outline, offset orange + ink shadow"""
    d, w = text_path(txt, x, y, size, 800, track)
    sw = sw or size * 0.12
    o1, o2 = size * 0.05, size * 0.075
    return (f'<g stroke-linejoin="round">'
            f'<path d="{d}" transform="translate({o2:.1f},{o2 * 1.3:.1f})" fill="{INK}" stroke="{INK}" stroke-width="{sw:.1f}"/>'
            f'<path d="{d}" transform="translate({o1:.1f},{o1 * 1.3:.1f})" fill="{shadow}" stroke="{shadow}" stroke-width="{sw * 0.7:.1f}"/>'
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{sw:.1f}"/>'
            f'<path d="{d}" fill="{fill}"/></g>'), w


def svg(w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{b}{body}</svg>'


# ---------------------------------------------------------------- A: gear emblem + wordmark
def concept_a(bg=None):
    sc = PAPER if bg == INK else INK
    body = gear(150, 150, 118, teeth=10, depth=0.17, sw=10)
    body += f'<circle cx="150" cy="150" r="70" fill="{PAPER}" stroke="{INK}" stroke-width="10"/>'
    body += bolt(150, 150, 50)
    ww = glyph_w('Yamil', 150)
    fs = fit_size('EL TALLER DE', ww - 6, 0.13)
    small, _ = text_path('EL TALLER DE', 302, 104, fs, 800, track=0.13)
    body += f'<path d="{small}" fill="{sc}"/>'
    word, w = title_word('Yamil', 296, 232, 150)
    body += word
    return svg(300 + w + 40, 300, body, bg)


# ---------------------------------------------------------------- B: workshop sign
def concept_b(bg=None):
    W, H = 760, 330
    body = f'<rect x="24" y="30" width="{W - 48}" height="{H - 60}" rx="46" fill="{INK}"/>'
    body += f'<rect x="12" y="16" width="{W - 48}" height="{H - 60}" rx="46" fill="{ORANGE}" stroke="{INK}" stroke-width="10"/>'
    body += f'<rect x="38" y="42" width="{W - 100}" height="{H - 112}" rx="30" fill="none" stroke="{ORANGE_D}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>'
    for sx, sy in ((50, 54), (W - 86, 54), (50, H - 94), (W - 86, H - 94)):
        body += f'<circle cx="{sx}" cy="{sy}" r="11" fill="{GOLD}" stroke="{INK}" stroke-width="5"/><path d="M{sx - 6},{sy} L{sx + 6},{sy}" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>'
    sw_ = glyph_w('El Taller de', 58, 800)
    small, _ = text_path('El Taller de', 12 + (W - 48 - sw_) / 2, 112, 58, 800)
    body += f'<path d="{small}" fill="{PAPER}" stroke="{INK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>'
    ww = glyph_w('Yamil', 170)
    word, _ = title_word('Yamil', 12 + (W - 48 - ww) / 2 - 6, 262, 170, fill=GOLD, shadow=ORANGE_D)
    body += word
    return svg(W, H, body, bg)


# ---------------------------------------------------------------- C: the Y is a wrench
def concept_c(bg=None):
    sc = PAPER if bg == INK else INK
    size, base = 170, 300
    lh = glyph_top('l', size)
    wy_h = lh + 6
    R = wy_h * 0.33
    left = 40
    cx = left + R + 6
    sw = size * 0.12
    wy, _ = wrench_y(cx, base - wy_h, wy_h, sw=sw, outside=True)
    o1, o2 = size * 0.05, size * 0.075
    shadow = (f'<g transform="translate({o2:.1f},{o2 * 1.3:.1f})">{wrench_y(cx, base - wy_h, wy_h, fill=INK, sw=sw, outside=True, hole=False)[0]}</g>'
              f'<g transform="translate({o1:.1f},{o1 * 1.3:.1f})"><g opacity="1">{wrench_y(cx, base - wy_h, wy_h, fill=ORANGE, sw=sw * 0.7, outside=True, hole=False)[0].replace(INK, ORANGE)}</g></g>')
    word, w = title_word('amil', cx + R + 8, base, size, fill=GOLD)
    total = cx + R + 8 + w - left
    fs = fit_size('EL TALLER DE', total, 0.13)
    small, _ = text_path('EL TALLER DE', left, base - lh - 30, fs, 800, track=0.13)
    body = f'<path d="{small}" fill="{sc}"/>' + shadow + wy + bolt(cx, base - wy_h + R * 0.5, R * 0.55, sw=5) + word
    return svg(int(left + total + 50), base + 40, body, bg)


# ---------------------------------------------------------------- emblems alone (app / avatar)
def emblem_a(bg=PAPER):
    body = f'<rect width="300" height="300" rx="66" fill="{bg}"/>' + gear(150, 150, 122, teeth=10, depth=0.17, sw=12)
    body += f'<circle cx="150" cy="150" r="72" fill="{PAPER}" stroke="{INK}" stroke-width="12"/>' + bolt(150, 150, 52)
    return svg(300, 300, body)


def emblem_b(bg=PAPER):
    body = f'<rect width="300" height="300" rx="66" fill="{bg}"/>'
    body += f'<rect x="40" y="70" width="230" height="170" rx="34" fill="{INK}"/><rect x="30" y="58" width="230" height="170" rx="34" fill="{ORANGE}" stroke="{INK}" stroke-width="10"/>'
    d, w = text_path('Y', 0, 0, 150)
    body += title_word('Y', 145 - w / 2, 196, 150, fill=GOLD, shadow=ORANGE_D)[0]
    for sx, sy in ((58, 86), (232, 86), (58, 200), (232, 200)):
        body += f'<circle cx="{sx}" cy="{sy}" r="9" fill="{GOLD}" stroke="{INK}" stroke-width="4"/>'
    return svg(300, 300, body)


def emblem_c(bg=PAPER):
    body = f'<rect x="0" y="0" width="300" height="300" rx="66" fill="{bg}"/>'
    wy, _ = wrench_y(150, 42, 216, sw=12)
    body += wy + bolt(150, 42 + 216 * 0.30 * 0.42, 216 * 0.30 * 0.42, sw=7)
    return svg(300, 300, body)


if __name__ == '__main__':
    out = {'A': concept_a(), 'B': concept_b(), 'C': concept_c(), 'A_dark': concept_a(INK), 'C_dark': concept_c(INK), 'C_emblem': emblem_c(), 'A_emblem': emblem_a(), 'B_emblem': emblem_b(), 'B_dark': concept_b(INK)}
    for k, v in out.items():
        open(f'concept_{k}.svg', 'w').write(v)
    print('ok')
