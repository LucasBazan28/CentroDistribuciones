# Normalizes brand logos: transparent background, trimmed, padded, consistent max size.
# Reads the originals in public/logos and writes public/logos/marcas/<slug>.png.
#
#   pip install pillow numpy
#   python3 scripts/normalize-logos.py
#
# Then update width/height in app/lib/brands.ts with the printed sizes.
# To add a brand: drop its logo in public/logos, add a row to LOGOS and to BRANDS.
#   mode 'white': logo on a white/light background (jpeg ok) -> white becomes transparent
#   mode 'keep':  already has a transparent background
from pathlib import Path
import numpy as np
from PIL import Image

SRC = str(Path(__file__).resolve().parent.parent / 'public' / 'logos') + '/'
OUT = SRC + 'marcas/'

# slug, source file, mode
LOGOS = [
    ('zoloda', 'LOGO-ZOLODA.png', 'keep'),
    ('weg', 'LOGO-WEG.jpeg', 'white'),
    ('wentinck', 'LOGO-WTK.png', 'keep'),
    ('tecnobox', 'LOGO-TECNOBOX-RGB-VERT.png', 'keep'),
    ('scame', 'LOGO-SCAME.jpeg', 'white'),
    ('hellermann-tyton', 'LOGO-HELLERMANN.jpeg', 'white'),
    ('tramontina', 'LOGO-TRAMONTINA.png', 'white'),
    ('imsa', 'LOGO-IMSA.jpeg', 'white'),
    ('nuban', 'LOGO NUBAN.png', 'nuban'),
]

MAX_H, MAX_W = 240, 720


def white_to_alpha(im):
    """GIMP-style color-to-alpha against white, with near-white snapped to transparent."""
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255.0
    dist = (1.0 - a).max(axis=2)                      # 0 = white, 1 = fully saturated/dark
    alpha = np.clip((dist - 0.04) / 0.96, 0, 1)       # snap jpeg noise near white to 0
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None])) / safe, 0, 1)
    out = np.dstack([rgb, alpha]) * 255
    return Image.fromarray(out.round().astype(np.uint8))


def nuban(im):
    """White lettering on an orange box -> orange lettering on transparent."""
    a = np.asarray(im.convert('RGBA'), dtype=np.float32)
    orange = np.array([233, 91, 12], dtype=np.float32)
    blue = a[..., 2]
    alpha = np.clip((blue - 40) / (235 - 40), 0, 1) * (a[..., 3] / 255.0)
    out = np.zeros_like(a)
    out[..., :3] = orange
    out[..., 3] = alpha * 255
    return Image.fromarray(out.round().astype(np.uint8))


def trim_pad_resize(im):
    alpha = np.asarray(im)[..., 3]
    ys, xs = np.where(alpha > 10)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    w, h = im.size
    pad = max(2, round(min(w, h) * 0.03))
    canvas = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad))
    w, h = canvas.size
    s = min(MAX_H / h, MAX_W / w)
    if s < 1:
        canvas = canvas.resize((round(w * s), round(h * s)), Image.LANCZOS)
    return canvas


for slug, f, mode in LOGOS:
    im = Image.open(SRC + f)
    if im.mode == 'CMYK':
        im = im.convert('RGB')
    if mode == 'white':
        im = white_to_alpha(im)
    elif mode == 'nuban':
        im = nuban(im)
    else:
        im = im.convert('RGBA')
    im = trim_pad_resize(im)
    im.save(OUT + slug + '.png', optimize=True)
    print(slug, im.size)
