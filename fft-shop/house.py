"""Field Force Supply Company house style.

Front: the FF logo (spearhead over FF) with a large job code under it, on the left chest.
Back:  slogan in Barlow Condensed ExtraBold, job title under it in wide tracking.
Garment placements come from the original 1536x2048 tee art, expressed as fractions
of the canvas so they scale to any print area. The chest mark's own proportions come
from the approved 0481 chest print (Drive: Field Force Supply Company > Product Images >
New Art Style > 0481 chest print.png).
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
FONT_HEAVY = ROOT / "fonts" / "barlow-condensed-800.ttf"
# Approved FF logo (Drive: Product Images > Logos > "Field Force logo - white.png"), alpha only
LOGO_MASK = Image.open(ROOT / "brand" / "ff-logo-mask.png").convert("L")
LOGO_AR = LOGO_MASK.height / LOGO_MASK.width   # ~1.634

DARK = {"logo": "#CDBB91", "text": "#E6E0D0"}   # on Black, Navy, greens, Charcoal, Brown
LIGHT = {"logo": "#111111", "text": "#111111"}  # on Sand, Sport Grey, Khaki, Stone
LIGHT_GARMENTS = {"Sand", "Sport Grey", "Khaki", "Stone", "Natural", "White", "Ash",
                  "Heather Grey", "Solid Warm Gray", "Athletic Heather"}
THREAD = {"dark": "#B49A6A", "camo": "#F4F1E8", "light": "#111111"}   # embroidery-safe

# original tee: 1536x2048 art placed at scale 0.934 on the 3951x4919 Gildan 5000 area
TEE_ART = (3690, 4920)
TEE_SCALE = 0.934


def inks(color: str) -> dict:
    return LIGHT if color in LIGHT_GARMENTS else DARK


def rgba(h: str) -> tuple:
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def _font_for_cap(cap_px: float) -> ImageFont.FreeTypeFont:
    probe = ImageFont.truetype(str(FONT_HEAVY), 1000)
    l, t, r, b = probe.getbbox("H")
    return ImageFont.truetype(str(FONT_HEAVY), max(6, int(1000 * cap_px / (b - t))))


def _tracked_width(d, text, f, track):
    return sum(d.textlength(c, font=f) for c in text) + track * f.size * (len(text) - 1)


def tracked_text(img, cx, top, text, cap_px, color, track, max_w=None):
    """Draw caps text centered at cx with its cap top at `top`; shrink to fit max_w. Returns cap height."""
    d = ImageDraw.Draw(img)
    f = _font_for_cap(cap_px)
    if max_w:
        w = _tracked_width(d, text, f, track)
        if w > max_w:
            cap_px *= max_w / w
            f = _font_for_cap(cap_px)
    w = _tracked_width(d, text, f, track)
    off = f.getbbox("H")[1]
    x = cx - w / 2
    for ch in text:
        d.text((x, top - off), ch, font=f, fill=rgba(color))
        x += d.textlength(ch, font=f) + track * f.size
    return cap_px


def paste_logo(img, x, y, width, color):
    h = int(width * LOGO_MASK.height / LOGO_MASK.width)
    m = LOGO_MASK.resize((int(width), h), Image.LANCZOS)
    layer = Image.new("RGBA", m.size, rgba(color))
    layer.putalpha(m)
    img.alpha_composite(layer, (int(x), int(y)))
    return h


# Chest mark proportions, measured on the approved 0481 chest print (logo 814px wide):
# gap logo -> code 80px, code cap height 360px, code about 1.12x the logo's width.
CODE_GAP, CODE_CAP, CODE_TRACK = 0.098, 0.442, 0.03
# Call sites pass `size` = the width the old logo had at that spot. The new mark is drawn
# as tall as the old one was there, so placement on every garment stays the same.
_OLD_LOGO_AR, _OLD_CODE = 1.4576, (66 + 59) / 417


def chest_block(img, cx, top, size, mos, color):
    """FF logo with the job code under it, centered on cx (approved FF chest mark)."""
    if mos:
        logo_w = size * (_OLD_LOGO_AR + _OLD_CODE) / (LOGO_AR + CODE_GAP + CODE_CAP)
    else:
        logo_w = size * _OLD_LOGO_AR / LOGO_AR
    h = paste_logo(img, cx - logo_w / 2, top, logo_w, color)
    if mos:
        tracked_text(img, cx, top + h + CODE_GAP * logo_w, mos, CODE_CAP * logo_w, color, CODE_TRACK,
                     max_w=1.2 * logo_w)


def back_block(img, cx, top, cap, lines, sub, color, max_w):
    """Slogan lines (cap height `cap`, pitch 1.466 cap) plus tracked job title."""
    y = top
    for ln in lines:
        used = tracked_text(img, cx, y, ln, cap, color, 0.04, max_w)
        y += used + cap * 0.466
    y = y - cap * 0.466 + cap * 0.323
    if sub:
        tracked_text(img, cx, y, sub, cap * 0.317, color, 0.44, max_w)


# ------------------------------------------------------------ product art

def tee_front(mos, color, logo_scale=1.0):
    W, H = TEE_ART
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    logo_w = W * 0.2715 * logo_scale
    chest_block(img, W * 0.736, H * 0.080, logo_w, mos, inks(color)["logo"])
    return img


def tee_back(lines, sub, color):
    W, H = TEE_ART
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    back_block(img, W * 0.4987, H * 0.0977, H * 0.0923, lines, sub, inks(color)["text"], W * 0.82)
    return img


def tee_back_logo(color, tagline="FIELD FORCE APPAREL"):
    W, H = TEE_ART
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    lw = W * 0.40
    h = paste_logo(img, W / 2 - lw / 2, H * 0.08, lw, inks(color)["logo"])
    if tagline:
        tracked_text(img, W / 2, H * 0.08 + h + H * 0.035, tagline, H * 0.0293, inks(color)["text"], 0.44, W * 0.8)
    return img


def hoodie_front(mos, color, size=(2919, 1944)):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    # same physical size as the tee chest logo (~3.3in wide at 300dpi), on the left chest
    chest_block(img, W * 0.74, H * 0.05, 930, mos, inks(color)["logo"])
    return img


def hoodie_back(lines, sub, color, size=(3033, 2528)):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    back_block(img, W / 2, H * 0.17, 454, lines, sub, inks(color)["text"], W * 0.86)  # below the hood
    return img


def hoodie_back_logo(color, size=(3033, 2528)):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    lw = H * 0.62 * LOGO_MASK.width / LOGO_MASK.height
    h = paste_logo(img, W / 2 - lw / 2, H * 0.05, lw, inks(color)["logo"])
    tracked_text(img, W / 2, H * 0.05 + h + H * 0.06, "FIELD FORCE APPAREL", H * 0.055, inks(color)["text"], 0.44, W * 0.8)
    return img


def leg_logo(mos, color, size=(1200, 4800)):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    chest_block(img, W / 2, H * 0.03, W * 0.6, mos, inks(color)["logo"])
    return img


def hat_front(color, mos=None, size=(1200, 675)):
    """Embroidered front: logo, or logo with the MOS code under it (one stitch location)."""
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    thread = THREAD["camo"] if color == "Green Camo" else THREAD["light"] if color in LIGHT_GARMENTS else THREAD["dark"]
    lh = H * (0.68 if mos else 0.9)
    lw = lh * LOGO_MASK.width / LOGO_MASK.height
    paste_logo(img, W / 2 - lw / 2, H * 0.04, lw, thread)
    if mos:
        tracked_text(img, W / 2, H * 0.04 + lh + H * 0.06, mos, H * 0.17, thread, 0.10)
    return img


def hat_side(mos, color, size=(600, 300)):
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    thread = THREAD["camo"] if color == "Green Camo" else THREAD["light"] if color in LIGHT_GARMENTS else THREAD["dark"]
    tracked_text(img, size[0] / 2, size[1] * 0.3, mos, size[1] * 0.4, thread, 0.10, size[0] * 0.7)
    return img


# ------------------------------------------------------------ tank tops
# Tank print areas are narrower than the tee's, and a racerback's back is narrow up
# top, so the chest logo sits a little closer to center and the back text a bit lower.
# Physical sizes match the tee (300 dpi): chest logo ~2.8in wide, slogan caps ~1.3in.

def tank_front(mos, color, size, logo_w=840, cx_off=700, top_frac=0.0):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    chest_block(img, W / 2 + cx_off, H * top_frac, logo_w, mos, inks(color)["logo"])
    return img


def tank_back(lines, sub, color, size, top_frac=0.10, cap=400, width_frac=0.78):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    back_block(img, W / 2, H * top_frac, cap, lines, sub, inks(color)["text"], W * width_frac)
    return img


def tank_back_logo(color, size, top_frac=0.10, height_frac=0.42):
    W, H = size
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    lh = H * height_frac
    lw = lh * LOGO_MASK.width / LOGO_MASK.height
    h = paste_logo(img, W / 2 - lw / 2, H * top_frac, lw, inks(color)["logo"])
    tracked_text(img, W / 2, H * top_frac + h + H * 0.04, "FIELD FORCE APPAREL", H * 0.03, inks(color)["text"], 0.44, W * 0.8)
    return img
