from PIL import Image, ImageFilter, ImageChops
import numpy as np, sys
SRC = '/home/user/TestUxT/docs/store/arte/icono-fuente-1024.png'
base = Image.open(SRC).convert('RGBA')
fg = Image.open('fg.png').convert('L')
W = {'ns': Image.open('wrench-ns.png').convert('RGBA'), 'sp': Image.open('wrench.png').convert('RGBA')}

def wrench(kind, height, angle):
    w = W[kind]; w = w.crop(w.getbbox())
    w = w.resize((round(w.width * height / w.height), height), Image.LANCZOS)
    return w.rotate(angle, resample=Image.BICUBIC, expand=True)

def put(img, w, cx, cy, shadow=True):
    x, y = round(cx - w.width / 2), round(cy - w.height / 2)
    if shadow:
        a = w.split()[3].point(lambda v: v * 0.35)
        sh = Image.new('RGBA', w.size, (45, 35, 71, 0)); sh.putalpha(a)
        sh = sh.filter(ImageFilter.GaussianBlur(6))
        img.alpha_composite(sh, (x + 10, y + 14))
    img.alpha_composite(w, (x, y))

def front(img, region=None):
    """put Chispa (optionally only a box of it) back in front of the wrench"""
    m = fg if region is None else Image.composite(fg, Image.new('L', fg.size, 0), box_mask(region))
    img.paste(base, (0, 0), m)

def box_mask(b):
    m = Image.new('L', fg.size, 0); m.paste(255, b); return m

out = {}
# 1. the wrench is the antenna: it grips the bolt, its handle goes into Chispa's head
from scipy import ndimage
F = np.asarray(fg) > 127
top = F.copy(); top[262:] = False
lab, n = ndimage.label(top)
# the bolt itself: its ink outline and its saturated yellow, not the soft glow around it
A = np.asarray(base.convert('RGB')).astype(int); R_, G_, B_ = A[..., 0], A[..., 1], A[..., 2]
core = ((R_ < 120) & (G_ < 110) & (B_ < 140)) | ((R_ > 200) & (G_ > 170) & (B_ < 150) & (R_ - B_ > 90))
core[262:] = False
core[:, :395] = False; core[:, 640:] = False
cl, _ = ndimage.label(ndimage.binary_closing(core, iterations=1))
bolt = ndimage.binary_fill_holes(cl == cl[60, 540]) if cl[60, 540] else ndimage.binary_fill_holes(cl == np.bincount(cl[20:250, 420:620].ravel())[1:].argmax() + 1)
def mask(*parts):
    m = np.zeros_like(F)
    for p in parts: m |= p
    return Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.7))
below = lambda y: np.vstack([np.zeros((y, F.shape[1]), bool), F[y:]])
# the wrench replaces the antenna knob and grips the original bolt: the jaws in front of its sides,
# the bolt showing between them and above; the handle goes into the head
for name, H, cy in (('1-antena-llave', 440, 372), ('1b-antena-llave-grande', 520, 400)):
    im = base.copy()
    put(im, wrench('ns', H, 0), 512, cy)
    im.paste(base, (0, 0), mask(below(338)))
    out[name] = im
for k, v in out.items(): v.convert('RGB').save(f'{k}.png')

# board: each at 512 and 48 px, plus in a round mask
from PIL import ImageDraw
cards = [('0-actual', base.convert('RGB'))] + [(k, v.convert('RGB')) for k, v in out.items()]
B = Image.new('RGB', (len(cards) * 300 + 20, 400), '#f3ece0'); d = ImageDraw.Draw(B)
for i, (k, v) in enumerate(cards):
    x = 20 + i * 300
    big = v.resize((260, 260), Image.LANCZOS)
    m = Image.new('L', (260, 260), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 259, 259), 60, fill=255)
    B.paste(big, (x, 20), m)
    sm = v.resize((48, 48), Image.LANCZOS); mm = Image.new('L', (48, 48), 0); ImageDraw.Draw(mm).ellipse((0, 0, 47, 47), fill=255)
    B.paste(sm, (x + 70, 300), mm)
    sm2 = v.resize((72, 72), Image.LANCZOS); mm2 = Image.new('L', (72, 72), 0); ImageDraw.Draw(mm2).rounded_rectangle((0, 0, 71, 71), 16, fill=255)
    B.paste(sm2, (x + 140, 288), mm2)
    d.text((x, 370), k, fill='#2d2347')
B.save('board.png')
