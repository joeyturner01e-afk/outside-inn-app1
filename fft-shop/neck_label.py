"""Brand neck label: "FIELD FORCE SUPPLY COMPANY" with the FF spearhead, printed inside the neck.

    python neck_label.py render                 # write brand/neck-label-{dark,light}.png
    python neck_label.py apply PRODUCT_ID ...   # put the label on these Printify products
    python neck_label.py apply --all            # every product whose blueprint has a neck area

Dark garments get the cream label, light garments the black one. The neck print adds to
Printify's cost (2026-12-22: tee +$0.79, hoodie +$0.76, women's racerback +$0.91).
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import house  # noqa: E402
from printify import Printify  # noqa: E402

NECK_BLUEPRINTS = {6, 77, 18}   # Gildan 5000 tee, Gildan 18500 hoodie, Next Level 1533 racerback
INK = {"dark": house.DARK["text"], "light": house.LIGHT["text"]}
IDS = ROOT / "data" / "neck_label_ids.json"


def render():
    for name, ink in INK.items():
        W = 750
        img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        top = 163   # centers the 424px-tall block
        h = house.paste_logo(img, W / 2 - 85, top, 170, ink)
        y = top + h + 40
        house.tracked_text(img, W / 2, y, "FIELD FORCE", 70, ink, 0.12, W * 0.9)
        house.tracked_text(img, W / 2, y + 100, "SUPPLY COMPANY", 38, ink, 0.30, W * 0.9)
        img.save(ROOT / "brand" / f"neck-label-{name}.png")


def upload_ids(api):
    if IDS.exists():
        return json.loads(IDS.read_text())
    ids = {n: api.upload_png(str(ROOT / "brand" / f"neck-label-{n}.png"), f"ffsc-neck-label-{n}.png")["id"] for n in INK}
    IDS.write_text(json.dumps(ids, indent=1) + "\n")
    return ids


_colors = {}


def variant_colors(api, bp, pp):
    if (bp, pp) not in _colors:
        _colors[(bp, pp)] = {v["id"]: v["options"].get("color", "") for v in api.variants(bp, pp)}
    return _colors[(bp, pp)]


def apply(api, pid, ids):
    p = api.get_product(pid)
    if p["blueprint_id"] not in NECK_BLUEPRINTS:
        return "no neck area"
    colors = variant_colors(api, p["blueprint_id"], p["print_provider_id"])
    enabled = {v["id"] for v in p["variants"] if v["is_enabled"]}
    areas = []
    for pa in p["print_areas"]:
        cs = {colors.get(v, "") for v in pa["variant_ids"] if v in enabled}
        ink = "light" if cs and all(c in house.LIGHT_GARMENTS for c in cs) else "dark"
        phs = [{"position": ph["position"],
                "images": [{k: i[k] for k in ("id", "x", "y", "scale", "angle")} for i in ph["images"]]}
               for ph in pa["placeholders"] if ph["position"] != "neck" and ph["images"]]
        phs.append({"position": "neck", "images": [{"id": ids[ink], "x": 0.5, "y": 0.5, "scale": 1, "angle": 0}]})
        areas.append({"variant_ids": pa["variant_ids"], "placeholders": phs})
    api.update_product(pid, {"print_areas": areas})
    return "ok"


def main():
    if sys.argv[1] == "render":
        return render()
    api = Printify()
    ids = upload_ids(api)
    targets = sys.argv[2:]
    if targets == ["--all"]:
        targets, page = [], 1
        while True:
            r = api.list_products(page=page, limit=50)
            if not r["data"]:
                break
            targets += [x["id"] for x in r["data"] if x["blueprint_id"] in NECK_BLUEPRINTS]
            page += 1
    for pid in targets:
        try:
            print(pid, apply(api, pid, ids), flush=True)
        except Exception as e:
            print(pid, "ERROR", str(e)[:300], flush=True)
        time.sleep(0.3)


if __name__ == "__main__":
    main()
