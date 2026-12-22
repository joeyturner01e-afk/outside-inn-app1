"""Field Force Supply Company design generator: renders print-ready transparent PNGs from a slogan.

Each product gets art sized to its Printify print area (see data/brand.json),
so the image can be placed at scale 1.0. Four layout styles:
  stencil - stacked stencil type with a star rule and subtitle
  patch   - unit-patch style border with corner stars
  tag     - dog-tag silhouette with stamped lettering
  op      - field-order look: header strip, big type, coded footer
Hats are always a clean, embroidery-friendly two-line lockup (no distress).
Sweatpants get a single vertical line running up the left leg.
"""
from __future__ import annotations

import json
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
FONTS = ROOT / "fonts"
BRAND = json.loads((ROOT / "data" / "brand.json").read_text())

STENCIL = FONTS / "black-ops-one-400.ttf"
STENCIL_ALT = FONTS / "saira-stencil-one-400.ttf"
CONDENSED = FONTS / "oswald-700.ttf"
CONDENSED_MED = FONTS / "oswald-500.ttf"
DISPLAY = FONTS / "bebas-neue-400.ttf"


def hex_rgba(h: str, a: int = 255) -> tuple[int, int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), max(8, int(size)))


def text_size(draw, text, f, spacing=0):
    if spacing:
        w = sum(draw.textlength(ch, font=f) for ch in text) + spacing * (len(text) - 1)
    else:
        w = draw.textlength(text, font=f)
    l, t, r, b = draw.textbbox((0, 0), text, font=f)
    return w, b - t, t


def fit_font(draw, text, path, max_w, max_h, spacing_ratio=0.0):
    lo, hi = 8, 2000
    while lo < hi:
        mid = (lo + hi + 1) // 2
        f = font(path, mid)
        w, h, _ = text_size(draw, text, f, int(mid * spacing_ratio))
        if w <= max_w and h <= max_h:
            lo = mid
        else:
            hi = mid - 1
    return font(path, lo)


def draw_text_centered(draw, cx, top, text, f, fill, spacing=0):
    """Draw text horizontally centered at cx with its visible top at `top`. Returns height."""
    w, h, off = text_size(draw, text, f, spacing)
    x = cx - w / 2
    if spacing:
        for ch in text:
            draw.text((x, top - off), ch, font=f, fill=fill)
            x += draw.textlength(ch, font=f) + spacing
    else:
        draw.text((x, top - off), text, font=f, fill=fill)
    return h


def star(draw, cx, cy, r, fill):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.382
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    draw.polygon(pts, fill=fill)


def distress(img: Image.Image, seed: int, strength: float = 0.22) -> Image.Image:
    """Knock out speckles and scratches from the ink for a worn, vintage print."""
    w, h = img.size
    rnd = random.Random(seed)
    small = Image.effect_noise((max(1, w // 6), max(1, h // 6)), 90).resize((w, h), Image.BILINEAR)
    small = small.filter(ImageFilter.GaussianBlur(2))
    thr = int(255 * (1 - strength * 0.55))
    mask = small.point(lambda v: 0 if v > thr else 255)
    d = ImageDraw.Draw(mask)
    for _ in range(int(40 * strength * (w * h) / 1e7) + 20):
        x, y = rnd.randrange(w), rnd.randrange(h)
        L = rnd.randrange(w // 30, w // 8)
        a = rnd.uniform(-0.5, 0.5)
        d.line([(x, y), (x + L * math.cos(a), y + L * math.sin(a))], fill=0, width=max(2, w // 900))
    for _ in range(int(900 * strength)):
        x, y = rnd.randrange(w), rnd.randrange(h)
        r = rnd.randrange(2, max(3, w // 400))
        d.ellipse([x - r, y - r, x + r, y + r], fill=0)
    alpha = ImageChops.multiply(img.getchannel("A"), mask)
    img.putalpha(alpha)
    return img


# ---------------------------------------------------------------- layouts

def _art_box(size, top_frac=0.04, width_frac=0.9, height_frac=0.62):
    W, H = size
    bw, bh = int(W * width_frac), int(H * height_frac)
    return (W - bw) // 2, int(H * top_frac), bw, bh


def layout_stencil(img, box, s, ink, accent):
    d = ImageDraw.Draw(img)
    x, y, w, h = box
    cx = x + w / 2
    # star rule
    r = w * 0.028
    gap = r * 3.2
    for i in (-1, 0, 1):
        star(d, cx + i * gap, y + r, r if i == 0 else r * 0.75, accent if i == 0 else ink)
    lw = max(4, int(w * 0.008))
    d.rectangle([x, y + r - lw / 2, cx - gap * 1.6, y + r + lw / 2], fill=ink)
    d.rectangle([cx + gap * 1.6, y + r - lw / 2, x + w, y + r + lw / 2], fill=ink)
    cur = y + r * 2 + h * 0.05
    lines = s["lines"]
    line_h = (h * 0.74) / len(lines)
    for ln in lines:
        f = fit_font(d, ln, STENCIL, w, line_h * 0.86)
        cur += draw_text_centered(d, cx, cur, ln, f, ink) + line_h * 0.12
    sf = fit_font(d, s["sub"], CONDENSED, w * 0.82, h * 0.075, 0.12)
    cur += h * 0.02
    draw_text_centered(d, cx, cur, s["sub"], sf, ink, spacing=int(sf.size * 0.12))


def layout_patch(img, box, s, ink, accent):
    d = ImageDraw.Draw(img)
    x, y, w, h = box
    cx = x + w / 2
    t = max(6, int(w * 0.018))
    rad = int(w * 0.06)
    d.rounded_rectangle([x, y, x + w, y + h], radius=rad, outline=ink, width=t)
    inset = t * 2.2
    d.rounded_rectangle([x + inset, y + inset, x + w - inset, y + h - inset], radius=int(rad * 0.7), outline=ink, width=max(3, t // 3))
    sr = w * 0.03
    for sx in (x + inset + sr * 2.2, x + w - inset - sr * 2.2):
        star(d, sx, y + inset + sr * 2.2, sr, accent)
    inner_w = w - inset * 5
    band_h = h * 0.17
    lines = s["lines"]
    by = y + h - inset - band_h
    area_top = y + inset + sr * 4.4
    area_h = by - area_top
    line_h = area_h / len(lines)
    fonts = [fit_font(d, ln, STENCIL_ALT, inner_w, line_h * 0.8) for ln in lines]
    gap = area_h * 0.06
    heights = [text_size(d, ln, f)[1] for ln, f in zip(lines, fonts)]
    cur = area_top + (area_h - sum(heights) - gap * (len(lines) - 1)) / 2
    for ln, f in zip(lines, fonts):
        cur += draw_text_centered(d, cx, cur, ln, f, ink) + gap
    d.rectangle([x + inset, by, x + w - inset, y + h - inset], fill=ink)
    sf = fit_font(d, s["sub"], CONDENSED, inner_w * 0.9, band_h * 0.55, 0.1)
    sw, sh, _ = text_size(d, s["sub"], sf, int(sf.size * 0.1))
    # knock the subtitle out of the band
    knock = Image.new("L", img.size, 0)
    kd = ImageDraw.Draw(knock)
    draw_text_centered(kd, cx, by + (band_h - sh) / 2, s["sub"], sf, 255, spacing=int(sf.size * 0.1))
    a = ImageChops.subtract(img.getchannel("A"), knock)
    img.putalpha(a)


def layout_tag(img, box, s, ink, accent):
    d = ImageDraw.Draw(img)
    x, y, w, h = box
    # dog-tag silhouette: wide rounded rect with notch and hole
    tw, th = w * 0.92, h * 0.92
    tx, ty = x + (w - tw) / 2, y + (h - th) / 2
    t = max(6, int(w * 0.014))
    d.rounded_rectangle([tx, ty, tx + tw, ty + th], radius=int(th * 0.22), outline=ink, width=t)
    hr = th * 0.06
    hx, hy = tx + tw * 0.07, ty + th / 2
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], outline=ink, width=t)
    # ball chain
    for i in range(14):
        bx = hx - hr - (i + 1) * hr * 0.9
        if bx < x - w * 0.02:
            break
        d.ellipse([bx - hr * 0.3, hy - hr * 0.3, bx + hr * 0.3, hy + hr * 0.3], fill=ink)
    text_x0 = hx + hr * 2.5
    text_w = tx + tw - text_x0 - tw * 0.06
    cx = text_x0 + text_w / 2
    rows = s["lines"] + [s["sub"]]
    row_h = th * 0.78 / len(rows)
    cur = ty + th * 0.11
    for i, ln in enumerate(rows):
        f = fit_font(d, ln, DISPLAY if i == len(rows) - 1 else STENCIL, text_w, row_h * 0.8, 0.04)
        fill = accent if i == len(rows) - 1 else ink
        cur += draw_text_centered(d, cx, cur, ln, f, fill, spacing=int(f.size * 0.04)) + row_h * 0.2


def layout_op(img, box, s, ink, accent):
    d = ImageDraw.Draw(img)
    x, y, w, h = box
    cx = x + w / 2
    hdr_h = h * 0.1
    d.rectangle([x, y, x + w, y + hdr_h], fill=ink)
    knock = Image.new("L", img.size, 0)
    kd = ImageDraw.Draw(knock)
    hf = fit_font(d, "FIELD ORDER  //  FF", CONDENSED, w * 0.8, hdr_h * 0.56, 0.2)
    _, hh, _ = text_size(d, "FIELD ORDER  //  FF", hf, int(hf.size * 0.2))
    draw_text_centered(kd, cx, y + (hdr_h - hh) / 2, "FIELD ORDER  //  FF", hf, 255, spacing=int(hf.size * 0.2))
    img.putalpha(ImageChops.subtract(img.getchannel("A"), knock))
    d = ImageDraw.Draw(img)
    lines = s["lines"]
    area_top, area_h = y + hdr_h + h * 0.06, h * 0.6
    line_h = area_h / len(lines)
    cur = area_top
    for ln in lines:
        f = fit_font(d, ln, DISPLAY, w, line_h * 0.95, 0.02)
        cur += draw_text_centered(d, cx, cur, ln, f, ink, spacing=int(f.size * 0.02)) + line_h * 0.05
    rule_y = y + h * 0.82
    lw = max(4, int(w * 0.006))
    d.rectangle([x, rule_y, x + w * 0.38, rule_y + lw], fill=accent)
    d.rectangle([x + w * 0.62, rule_y, x + w, rule_y + lw], fill=accent)
    star(d, cx, rule_y + lw / 2, w * 0.025, accent)
    sf = fit_font(d, s["sub"], CONDENSED_MED, w * 0.9, h * 0.08, 0.15)
    draw_text_centered(d, cx, rule_y + h * 0.06, s["sub"], sf, ink, spacing=int(sf.size * 0.15))


LAYOUTS = {"stencil": layout_stencil, "patch": layout_patch, "tag": layout_tag, "op": layout_op}


# ---------------------------------------------------------------- products

def render_apparel(s, size, ink, accent, product):
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    if product == "hoodie":   # wide, short front area: keep the art chest-sized
        box = _art_box(size, top_frac=0.05, width_frac=0.6, height_frac=0.9)
    else:
        box = _art_box(size, top_frac=0.03, width_frac=0.9, height_frac=0.66)
    style = s.get("style", "stencil")
    if style in ("tag", "patch"):
        x, y, w, h = box
        if style == "patch" and product != "hoodie":   # squarer patch, a bit narrower on tees
            w2 = int(w * 0.8)
            x, w = x + (w - w2) // 2, w2
        nh = int(w * (0.55 if style == "tag" else 0.72))
        box = (x, y + (h - nh) // 6, w, nh)
    LAYOUTS[style](img, box, s, ink, accent)
    return img


def render_hat(s, size, ink, accent):
    img = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    W, H = size
    lines = s["lines"] if len(s["lines"]) <= 2 else [" ".join(s["lines"][:-1]), s["lines"][-1]]
    cx = W / 2
    mw = W * 0.86
    line_h = H * 0.72 / len(lines)
    cur = H * 0.1
    for ln in lines:
        f = fit_font(d, ln, STENCIL_ALT, mw, line_h * 0.82)
        cur += draw_text_centered(d, cx, cur, ln, f, ink) + line_h * 0.16
    # simple underline bar with a star: bold enough to embroider
    bar_y = min(cur + H * 0.02, H * 0.9)
    bw = W * 0.5
    d.rectangle([cx - bw / 2, bar_y, cx - H * 0.08, bar_y + H * 0.025], fill=accent)
    d.rectangle([cx + H * 0.08, bar_y, cx + bw / 2, bar_y + H * 0.025], fill=accent)
    star(d, cx, bar_y + H * 0.0125, H * 0.055, accent)
    return img


def render_leg(s, size, ink, accent):
    W, H = size
    text = " ".join(s["lines"])
    # draw horizontally on a canvas H x W, then rotate 90 deg so it runs up the leg
    img = Image.new("RGBA", (H, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    run = H * 0.86
    f = fit_font(d, text, STENCIL, run * 0.8, W * 0.7)
    tw, th, off = text_size(d, text, f)
    x0 = H * 0.1
    ty = (W - th) / 2
    d.text((x0, ty - off), text, font=f, fill=ink)
    sr = th * 0.42
    star(d, x0 - sr * 1.8, W / 2, sr, accent)
    d.rectangle([x0 + tw + sr, W / 2 - th * 0.04, x0 + tw + sr + run * 0.15, W / 2 + th * 0.04], fill=ink)
    return img.rotate(90, expand=True)


def render(slogan: dict, product: str, ink_name: str, accent_name: str, seed: int = 0) -> Image.Image:
    cfg = BRAND["products"][product]
    size = tuple(cfg["canvas"])
    ink = hex_rgba(BRAND["inks"][ink_name])
    accent = hex_rgba(BRAND["inks"][accent_name])
    if product == "hat":
        img = render_hat(slogan, size, ink, accent)
    elif product == "sweatpants":
        img = render_leg(slogan, size, ink, accent)
    else:
        img = render_apparel(slogan, size, ink, accent, product)
    if cfg.get("distress"):
        img = distress(img, seed=seed)
    return img


def mockup(art: Image.Image, garment_hex: str, product: str, width: int = 520) -> Image.Image:
    """Quick flat preview of the art on a garment-colored panel (not a Printify mockup)."""
    bg = hex_rgba(garment_hex)
    ratio = art.height / art.width
    W = width
    H = int(W * (1.15 if product != "hat" else 0.62))
    panel = Image.new("RGBA", (W, H), bg)
    scale = {"tee": 0.78, "hoodie": 1.15}.get(product, 0.9)
    aw = int(W * scale) if product != "sweatpants" else int(H * 0.9 / ratio)
    ah = int(aw * ratio)
    if ah > H * 0.92:
        ah = int(H * 0.92)
        aw = int(ah / ratio)
    a = art.resize((aw, ah), Image.LANCZOS)
    panel.alpha_composite(a, ((W - aw) // 2, int(H * 0.06)))
    return panel.convert("RGB")
