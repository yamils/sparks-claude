#!/usr/bin/env python3
"""
Generates the Android launcher icons and splash images from the web icons, so the app and the
PWA look the same. Run it again only if public/icon-512.png or public/icon-maskable-512.png change:

    python3 scripts/android-icons.py

Needs Python 3 with Pillow (pip install pillow). The generated PNGs are committed, so building
the app does NOT need Python.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / 'android/app/src/main/res'
ICON = Image.open(ROOT / 'public/icon-512.png').convert('RGBA')
MASKABLE = Image.open(ROOT / 'public/icon-maskable-512.png').convert('RGBA')
ICON_BG = '#10D2FB'   # the icon's own turquoise (edge colour)
SPLASH_BG = '#FFF3DC'  # same as capacitor.config.json backgroundColor / --paper

DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def resized(im: Image.Image, size: int) -> Image.Image:
    return im.resize((size, size), Image.LANCZOS)


def masked(im: Image.Image, size: int, radius: float) -> Image.Image:
    """im scaled to size with rounded corners (radius as a fraction of size; 0.5 = circle)"""
    big = size * 4
    mask = Image.new('L', (big, big), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, big - 1, big - 1), radius=int(big * radius), fill=255)
    out = resized(im, size)
    out.putalpha(mask.resize((size, size), Image.LANCZOS))
    return out


def adaptive_foreground(size: int) -> Image.Image:
    # 108dp layer; launchers show the middle 72dp and only guarantee a 66dp circle. The icon is a
    # full-bleed picture whose character fills the frame, so it goes in at 74dp: the 72dp window
    # shows (almost) all of it, as on Google Play, and the edges are stretched for parallax.
    inner = round(size * 74 / 108)
    off = (size - inner) // 2
    art = resized(MASKABLE, inner)
    # the margin (seen only while a launcher animates the icon) gets a blurred copy: soft colour,
    # not a second, bigger Chispa peeking out around the first one
    canvas = art.resize((size, size), Image.LANCZOS).filter(ImageFilter.GaussianBlur(size * 0.05))
    # the sharp art fades into it over a thin band, so no seam shows either
    big = inner * 4
    fade = Image.new('L', (big, big), 0)
    band = round(big * 0.006)  # inside the 1dp between the 74dp art and the 72dp window
    ImageDraw.Draw(fade).rectangle((band, band, big - 1 - band, big - 1 - band), fill=255)
    fade = fade.filter(ImageFilter.GaussianBlur(band * 0.6)).resize((inner, inner), Image.LANCZOS)
    art.putalpha(fade)
    canvas.alpha_composite(art, (off, off))
    return canvas


def splash(w: int, h: int) -> Image.Image:
    canvas = Image.new('RGBA', (w, h), SPLASH_BG)
    s = round(min(w, h) * 0.34)
    canvas.alpha_composite(masked(ICON, s, 0.22), ((w - s) // 2, (h - s) // 2))
    return canvas.convert('RGB')


def save(im: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, optimize=True)
    print('  ', path.relative_to(ROOT), im.size)


for name, k in DENSITIES.items():
    d = RES / f'mipmap-{name}'
    legacy = round(48 * k)
    save(masked(ICON, legacy, 0.18), d / 'ic_launcher.png')
    save(masked(ICON, legacy, 0.5), d / 'ic_launcher_round.png')
    save(adaptive_foreground(round(108 * k)), d / 'ic_launcher_foreground.png')
    # splash for Android < 12 (Android 12+ draws its own: the app icon on SPLASH_BG)
    save(splash(round(480 * k), round(320 * k)), RES / f'drawable-land-{name}' / 'splash.png')
    save(splash(round(320 * k), round(480 * k)), RES / f'drawable-port-{name}' / 'splash.png')
save(splash(480, 320), RES / 'drawable' / 'splash.png')
