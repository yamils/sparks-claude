"""
El Taller de Yamil · logotipo (concepto C: la Y es una llave inglesa).

Genera en docs/logo/final/ todas las versiones en SVG (texto convertido a trazos, no hace falta
la tipografía instalada). Los PNG y la hoja de uso los arma export.js.

    cd docs/logo && npm pack @fontsource/baloo-2 && tar xzf fontsource-baloo-2-*.tgz && python3 brand.py && node export.cjs
"""
import math, os
from logo import F, INK, ORANGE, ORANGE_D, GOLD, PAPER, WHITE, text_path, glyph_w, glyph_top, bolt

OUT = 'final'
os.makedirs(OUT, exist_ok=True)
SIZE = 170          # "amil" size
BASE = 300          # its baseline
TRACK = 0.13        # small line tracking (em)


def wrench_d(cx, top, h):
    """outline of the open-end wrench that makes the Y, plus the handle hole (even-odd)"""
    R, w, ws = h * 0.35, h * 0.10, h * 0.14
    cy = top + R
    sy, ss = math.sqrt(R * R - w * w), math.sqrt(R * R - ws * ws)
    slot_bottom = cy - ss + R * 1.2
    bottom = top + h
    d = (f'M{cx - ws:.1f},{cy - ss:.1f} L{cx - ws:.1f},{slot_bottom - ws:.1f} '
         f'A{ws:.1f},{ws:.1f} 0 0 0 {cx + ws:.1f},{slot_bottom - ws:.1f} L{cx + ws:.1f},{cy - ss:.1f} '
         f'A{R:.1f},{R:.1f} 0 0 1 {cx + w:.1f},{cy + sy:.1f} L{cx + w:.1f},{bottom - w:.1f} '
         f'A{w:.1f},{w:.1f} 0 0 1 {cx - w:.1f},{bottom - w:.1f} L{cx - w:.1f},{cy + sy:.1f} '
         f'A{R:.1f},{R:.1f} 0 0 1 {cx - ws:.1f},{cy - ss:.1f} Z')
    hr, hy = w * 0.45, bottom - w * 2.2
    hole = f' M{cx - hr:.1f},{hy:.1f} a{hr:.1f},{hr:.1f} 0 1 0 {2 * hr:.1f},0 a{hr:.1f},{hr:.1f} 0 1 0 {-2 * hr:.1f},0 Z'
    return d + hole, R


def spark_d(cx, cy, s):
    pts = [(0.15, -1), (-0.55, 0.12), (-0.02, 0.12), (-0.22, 1), (0.6, -0.22), (0.05, -0.22), (0.32, -1)]
    return 'M' + ' L'.join(f'{cx + px * s:.1f},{cy + py * s:.1f}' for px, py in pts) + 'Z'


def layered(d, fill, sw, shadow, outline=INK, evenodd=False):
    """the game-title look: outline that only grows outwards + orange and ink offset shadow"""
    fr = ' fill-rule="evenodd"' if evenodd else ''
    o1, o2 = SIZE * 0.05, SIZE * 0.075
    s = ''
    if shadow:
        s += f'<path d="{d}" transform="translate({o2:.1f},{o2 * 1.3:.1f})" fill="{outline}" stroke="{outline}" stroke-width="{sw:.1f}" stroke-linejoin="round"/>'
        s += f'<path d="{d}" transform="translate({o1:.1f},{o1 * 1.3:.1f})" fill="{shadow}" stroke="{shadow}" stroke-width="{sw * 0.7:.1f}" stroke-linejoin="round"/>'
    if sw:
        s += f'<path d="{d}" fill="{outline}" stroke="{outline}" stroke-width="{sw:.1f}" stroke-linejoin="round"/>'
    s += f'<path d="{d}"{fr} fill="{fill}"/>'
    return s


def mark(style='color', small=True, line='EL TALLER DE', after='', below=False, label='El Taller de Yamil', inline=None):
    """the logo. style: color | dark | ink | white. small: with the "EL TALLER DE" line.
    inline: 'left' / 'right' puts that line on the same baseline as the name (one-line logo, for headers)"""
    flat = style in ('ink', 'white')
    one = INK if style == 'ink' else WHITE
    sw = 0 if flat else SIZE * 0.12
    lh = glyph_top('l', SIZE)
    h = lh + 6
    left = 24 + (0 if flat else sw / 2)
    R = h * 0.35
    FS_IN, GAP_IN = 60, 30
    lw_in = glyph_w(line, FS_IN, 800, TRACK) if small and inline else 0
    cx = left + (lw_in + GAP_IN if inline == 'left' else 0) + R
    wd, R = wrench_d(cx, BASE - h, h)
    word_x = cx + R + 8
    word, w = text_path('amil' + after, word_x, BASE, SIZE, 800)
    right = word_x + w
    total = right - left
    end = right + GAP_IN + lw_in if inline == 'right' else right
    body = ''
    top = BASE - h
    if small and inline:
        fs = FS_IN
        sd, _ = text_path(line, left if inline == 'left' else right + GAP_IN, BASE, fs, 800, TRACK)
        body += f'<path d="{sd}" fill="{one if flat else (PAPER if style == "dark" else INK)}"/>'
        top = BASE - h - h * 0.12
    elif small:
        fs = min(total / glyph_w(line, 1, 800, TRACK), 58)
        lw = glyph_w(line, fs, 800, TRACK)
        if below:  # under the name, right-aligned with it
            sd, _ = text_path(line, right - lw, BASE + SIZE * 0.12 + 18 + fs * 0.72, fs, 800, TRACK)
        else:
            sd, _ = text_path(line, left, BASE - lh - 44, fs, 800, TRACK)
        body += f'<path d="{sd}" fill="{one if flat else (PAPER if style == "dark" else INK)}"/>'
        top = BASE - h - h * 0.12 if below else BASE - lh - 44 - fs * 0.72
    else:
        top = BASE - h - h * 0.12
    sx, sy, ss = cx, BASE - h + h * 0.02, h * 0.23
    if flat:
        body += f'<path d="{wd}" fill-rule="evenodd" fill="{one}"/>'
        body += f'<path d="{spark_d(sx, sy, ss)}" fill="{one}"/>'
        body += f'<path d="{word}" fill="{one}"/>'
    else:
        body += layered(wd, ORANGE, sw, ORANGE_D if style == 'color' else ORANGE, evenodd=True)
        body += f'<path d="{spark_d(sx, sy, ss)}" fill="{GOLD}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
        body += layered(word, GOLD, sw, ORANGE)
    pad = 24
    x0, y0 = left - pad - sw / 2, top - pad - sw / 2
    x1, y1 = end + pad + SIZE * 0.1, BASE + pad + SIZE * 0.12 + ((18 + fs * 0.72) if small and below and not inline else 0)
    bg = f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" fill="{INK}"/>' if style == 'dark' else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1 - x0:.0f} {y1 - y0:.0f}" '
            f'width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" role="img" aria-label="{label}">{bg}{body}</svg>')


def emblem(style='color', tile=None):
    """the wrench alone (avatars, favicon, app tile). tile: background colour of a rounded square"""
    sw = 0 if style in ('ink', 'white') else 14
    one = INK if style == 'ink' else WHITE
    h = 220
    wd, R = wrench_d(150, 150 - h / 2 + 14, h)
    sx, sy, ss = 150, 150 - h / 2 + 14 + h * 0.05, h * 0.19
    body = f'<rect width="300" height="300" rx="68" fill="{tile}"/>' if tile else ''
    if sw:
        body += layered(wd, ORANGE, sw, None, evenodd=True)
        body += f'<path d="{spark_d(sx, sy, ss)}" fill="{GOLD}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    else:
        body += f'<path d="{wd}" fill-rule="evenodd" fill="{one}"/><path d="{spark_d(sx, sy, ss)}" fill="{one}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300" role="img" aria-label="El Taller de Yamil">{body}</svg>'


if __name__ == '__main__':
    files = {
        'logo-color.svg': mark('color'),
        'logo-fondo-oscuro.svg': mark('dark'),
        'logo-una-tinta.svg': mark('ink'),
        'logo-blanco.svg': mark('white'),
        'logo-compacto-color.svg': mark('color', small=False),
        'logo-compacto-una-tinta.svg': mark('ink', small=False),
        'logo-color-pt.svg': mark('color', line='A OFICINA DO', label='A Oficina do Yamil'),
        'logo-color-en.svg': mark('color', line='WORKSHOP', after='’s', below=True, label='Yamil’s Workshop'),
        'logo-linea-color.svg': mark('color', inline='left'),
        'logo-linea-color-pt.svg': mark('color', line='A OFICINA DO', inline='left', label='A Oficina do Yamil'),
        'logo-linea-color-en.svg': mark('color', line='WORKSHOP', after='’s', inline='right', label='Yamil’s Workshop'),
        'logo-color-fr.svg': mark('color', line='L’ATELIER DE', label='L’Atelier de Yamil'),
        'logo-linea-color-fr.svg': mark('color', line='L’ATELIER DE', inline='left', label='L’Atelier de Yamil'),
        'logo-color-it.svg': mark('color', line='LA BOTTEGA DI', label='La Bottega di Yamil'),
        'logo-linea-color-it.svg': mark('color', line='LA BOTTEGA DI', inline='left', label='La Bottega di Yamil'),
        'emblema-color.svg': emblem('color'),
        'emblema-una-tinta.svg': emblem('ink'),
        'emblema-blanco.svg': emblem('white'),
        'emblema-app.svg': emblem('color', tile=PAPER),
    }
    for name, s in files.items():
        open(os.path.join(OUT, name), 'w').write(s)
    print('\n'.join(files))
