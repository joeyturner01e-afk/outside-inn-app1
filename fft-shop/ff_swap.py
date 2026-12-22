"""Turn FFT art into FF art: keep the spearhead and any other lines, replace the 'FFT' letters row
with just its first two letters, re-centered. Works on the original tees and the logo-line backs."""
import numpy as np
from PIL import Image


def _runs(mask):
    runs, s = [], None
    for i, v in enumerate(mask):
        if v and s is None:
            s = i
        if not v and s is not None:
            runs.append((s, i)); s = None
    if s is not None:
        runs.append((s, len(mask)))
    return runs


def fft_to_ff(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    a = np.array(img)
    alpha = a[..., 3] > 40
    bbox = img.getbbox()
    x0, x1 = bbox[0], bbox[2]
    rows = _runs(alpha[:, x0:x1].any(1))
    # the logo is the topmost element: [spearhead, FFT, ...]; the FFT row is the 2nd row block
    # that splits into exactly 3 letter columns
    for (r0, r1) in rows[1:]:
        cols = _runs(alpha[r0:r1, :].any(0))
        if len(cols) == 3:
            break
    else:
        raise ValueError("no FFT row found")
    a0, a1 = cols[0][0], cols[1][1]           # F F
    left, right = cols[0][0], cols[2][1]      # whole FFT
    cx = (left + right) / 2
    out = a.copy()
    out[r0:r1, left:right] = 0
    w = a1 - a0
    nx = int(round(cx - w / 2))
    out[r0:r1, nx:nx + w] = a[r0:r1, a0:a1]
    return Image.fromarray(out)


def retag(img: Image.Image, text="FIELD FORCE SUPPLY CO.") -> Image.Image:
    """Replace the tracked tagline under the logo (the last row block) with new text, same size/color."""
    import house
    a = np.array(img.convert("RGBA"))
    alpha = a[..., 3] > 40
    rows = _runs(alpha.any(1))
    r0, r1 = rows[-1]
    cols = np.where(alpha[r0:r1].any(0))[0]
    ys, xs = np.where(alpha[r0:r1])
    color = "#%02X%02X%02X" % tuple(int(v) for v in np.median(a[r0:r1][ys, xs][:, :3], axis=0))
    cx = (cols.min() + cols.max()) / 2
    a[r0 - 2:r1 + 2, :] = 0
    out = Image.fromarray(a)
    house.tracked_text(out, cx, r0, text, r1 - r0, color, 0.44, out.width * 0.9)
    return out
