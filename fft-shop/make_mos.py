"""Create FFT house-style products in Printify as unpublished drafts.

    python make_mos.py --count 2          # next 2 unused MOS designs (tee, hoodie, sweatpants, cap each)
    python make_mos.py --mos 0331         # one specific MOS
    python make_mos.py --logo-line        # the logo-only collection (run once)
    add --dry-run to render art into out/ without touching Printify

Style matches the original published FFT tees (see house.py). Prices follow the
shop's existing rule: Printify cost + 25%, per size. Nothing is published.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

import house  # noqa: E402
from printify import Printify, PrintifyError  # noqa: E402

DATA = ROOT / "data"
REF = json.loads((DATA / "house_reference.json").read_text())
CATALOG = DATA / "catalog.json"
MARKUP = 1.25  # existing FFT tees were cost x 1.25; still used for hoodies, pants, caps
TEE_PROFIT = 900  # tees: cost + $9, rounded up to .99 (S-XL = $24.99)


def price_for(kind, cost):
    if kind in ("tee", "tank"):
        return (cost + TEE_PROFIT + 99) // 100 * 100 - 1 if (cost + TEE_PROFIT) % 100 != 99 else cost + TEE_PROFIT
    return round(cost * MARKUP)

# blueprint, provider (Printify Choice, like the existing tees)
TEE = (6, 99)
HOODIE = (77, 99)
PANTS = (1398, 99)
CAP = (1447, 99)
TANK = (880, 99)     # Gildan 5200 unisex heavy cotton tank
WTANK = (18, 99)     # Next Level 1533 women's ideal racerback tank
TANK_SIZE, WTANK_FRONT, WTANK_BACK = (2681, 3051), (2872, 3513), (2869, 3264)
TANK_COLOR = {"Black": "Black", "Navy": "Navy", "Military Green": "Forest Green", "Forest Green": "Forest Green",
              "Charcoal": "Graphite Heather", "Sport Grey": "Sport Grey", "Sand": "Sport Grey"}
WTANK_COLOR = {"Black": "Solid Black", "Navy": "Solid Midnight Navy", "Military Green": "Solid Military Green",
               "Forest Green": "Solid Military Green", "Charcoal": "Solid Black", "Sport Grey": "Heather Grey",
               "Sand": "Heather Grey"}
LOGO_TANK_COLORS = ["Black", "Navy", "Forest Green", "Graphite Heather", "Sport Grey"]
LOGO_WTANK_COLORS = ["Solid Black", "Solid Midnight Navy", "Solid Military Green", "Solid Warm Gray", "Heather Grey"]
HOODIE_COLORS = {"Black", "Navy", "Military Green", "Sand", "Sport Grey", "Charcoal", "Forest Green", "Dark Heather"}
PANTS_COLORS = ["Black", "Navy", "Sand", "Sport Grey"]
CAP_COLORS = ["Black", "Navy", "Green Camo", "Khaki", "Stone"]
LOGO_TEE_COLORS = ["Black", "Military Green", "Navy", "Sand", "Sport Grey"]
LOGO_HOODIE_COLORS = ["Black", "Military Green", "Navy", "Sand", "Charcoal"]

DISCLAIMER = ("<p><em>FFT is an independent, veteran-owned brand. Not affiliated with or endorsed by the "
              "U.S. Department of Defense or any branch of the U.S. Armed Forces.</em></p>")
DESC = {
    "tee": REF["tee_description"],
    "hoodie": "<p>Gildan 18500 heavy blend hoodie. 50/50 cotton-poly fleece, double-lined hood, "
              "kangaroo pocket. Printed and shipped from the USA.</p>",
    "pants": "<p>Gildan fleece sweatpants with an elastic waistband and drawcord, printed on the left leg. "
             "Printed and shipped from the USA.</p>",
    "tank": "<p>Gildan 5200 heavy cotton tank: 100% cotton, classic fit, built for PT, the range and summer. "
            "Printed and shipped from the USA.</p>",
    "wtank": "<p>Next Level 1533 women's ideal racerback tank: lightweight, fitted, racerback cut for training "
             "and hot days. Printed and shipped from the USA.</p>",
    "cap": "<p>Classic low-profile dad cap, 100% cotton twill, embroidered. Adjustable strap; one size fits most.</p>",
}
BASE_TAGS = ["FFT", "Field Force Apparel", "military", "veteran owned", "USMC MOS", "Unisex"]


def load_catalog():
    return json.loads(CATALOG.read_text()) if CATALOG.exists() else []


def save_catalog(c):
    CATALOG.write_text(json.dumps(c, indent=2) + "\n")


def title_case(lines):
    small = {"the", "a", "an", "of", "on", "in", "at", "to", "for", "and"}
    words = " ".join(lines).lower().split()
    return " ".join(w if (i and w in small) else w[:1].upper() + w[1:] for i, w in enumerate(words))


class Builder:
    def __init__(self, api: Printify | None, outdir: Path):
        self.api, self.outdir, self.vcache = api, outdir, {}
        outdir.mkdir(parents=True, exist_ok=True)

    def variants(self, bp):
        if bp not in self.vcache:
            self.vcache[bp] = self.api.variants(*bp)
        return self.vcache[bp]

    def upload(self, img, name):
        f = self.outdir / name
        img.save(f, optimize=True)
        return self.api.upload_png(str(f), name)["id"] if self.api else None

    def create(self, kind, bp, title, groups, tags, neck=False, default_color=None):
        """groups: list of (colors, {position: (PIL image, scale)})"""
        print_areas, enabled = [], []
        for colors, placements in groups:
            phs = []
            for pos, (img, scale) in placements.items():
                iid = self.upload(img, f"{title.lower().replace(' ', '-').replace('|', '')}-{pos}-{colors[0].replace(' ', '')}.png")
                phs.append({"position": pos, "images": [{"id": iid, "x": 0.5, "y": 0.5, "scale": scale, "angle": 0}]})
            if neck:
                phs.append({"position": "neck", "images": [{"id": REF["neck_image_id"], "x": 0.5, "y": 0.5, "scale": 1, "angle": 0}]})
            if not self.api:
                continue
            ids = [v["id"] for v in self.variants(bp) if v["options"].get("color") in colors]
            if ids:
                print_areas.append({"variant_ids": ids, "placeholders": phs})
                enabled += ids
        if not self.api:
            return {"kind": kind, "title": title, "dry_run": True}
        dc = default_color or groups[0][0][0]
        cands = [v for v in self.variants(bp) if v["id"] in enabled and v["options"].get("color") == dc]
        default_id = next((v["id"] for v in cands if v["options"].get("size") in ("L", "One size")), cands[0]["id"] if cands else None)
        body = {"title": title, "description": DESC[kind] + DISCLAIMER, "blueprint_id": bp[0], "print_provider_id": bp[1],
                "variants": [{"id": i, "price": 1991, "is_enabled": True, "is_default": i == default_id} for i in enabled],
                "print_areas": print_areas, "tags": tags}
        try:
            prod = self.api.create_product(body)
        except PrintifyError as e:
            if neck:   # the shop's neck label is a text layer Printify won't reuse; go without it
                for pa in print_areas:
                    pa["placeholders"] = [p for p in pa["placeholders"] if p["position"] != "neck"]
                prod = self.api.create_product(body)
            else:
                raise
        fix = [{"id": v["id"], "price": price_for(kind, v["cost"])} for v in prod["variants"] if v["is_enabled"]]
        self.api.update_product(prod["id"], {"variants": fix})
        en = [v for v in prod["variants"] if v["is_enabled"]]
        print(f"  {title:<58} {len(en):>2} variants  cost ${min(v['cost'] for v in en)/100:.2f}+  -> {prod['id']}")
        return {"kind": kind, "title": title, "printify_id": prod["id"]}


def mos_products(b: Builder, d: dict):
    mos, lines, job, color = d["mos"], d["lines"], d["job"], d["color"]
    name = title_case(lines).replace(".", "")
    tags = BASE_TAGS + [f"MOS {mos}", job.title()]
    out = []
    out.append(b.create("tee", TEE, f"FFT {name} Tee - {mos}",
                        [([color], {"front": (house.tee_front(mos, color), house.TEE_SCALE),
                                    "back": (house.tee_back(lines, job, color), house.TEE_SCALE)})],
                        ["Men's Clothing", "T-shirts", "Women's Clothing", "Regular fit", "Crew neck"] + tags, neck=True))
    hc = color if color in HOODIE_COLORS else "Black"
    out.append(b.create("hoodie", HOODIE, f"FFT {name} Hoodie - {mos}",
                        [([hc], {"front": (house.hoodie_front(mos, hc), 1),
                                 "back": (house.hoodie_back(lines, job, hc), 1)})],
                        ["Hoodies", "Sweatshirts"] + tags))
    pant_groups = [([c], {"left_leg_front": (house.leg_logo(mos, c), 1)}) for c in PANTS_COLORS]
    out.append(b.create("pants", PANTS, f"FFT {mos} Sweatpants", pant_groups, ["Sweatpants", "Joggers"] + tags))
    # front logo only: side-stitched MOS added a second embroidery location (+$12.88 cost)
    cap_groups = [([c], {"front": (house.hat_front(c, mos), 1)}) for c in CAP_COLORS]
    out.append(b.create("cap", CAP, f"FFT {mos} Dad Cap", cap_groups, ["Hats", "Dad hats", "Embroidery"] + tags))
    out += mos_tanks(b, d)
    return out


def mos_tanks(b: Builder, d: dict):
    mos, lines, job, color = d["mos"], d["lines"], d["job"], d["color"]
    name = title_case(lines).replace(".", "")
    tags = BASE_TAGS + [f"MOS {mos}", job.title(), "Tank tops"]
    tc, wc = TANK_COLOR.get(color, "Black"), WTANK_COLOR.get(color, "Solid Black")
    return [
        b.create("tank", TANK, f"FFT {name} Tank - {mos}",
                 [([tc], {"front": (house.tank_front(mos, tc, TANK_SIZE), 1),
                          "back": (house.tank_back(lines, job, tc, TANK_SIZE), 1)})], ["Men's Clothing"] + tags),
        b.create("tank", WTANK, f"FFT {name} Women's Racerback Tank - {mos}",
                 [([wc], {"front": (house.tank_front(mos, wc, WTANK_FRONT, logo_w=760, cx_off=600, top_frac=0.0), 1),
                          "back": (house.tank_back(lines, job, wc, WTANK_BACK, top_frac=0.2, cap=330, width_frac=0.62), 1)})],
                 ["Women's Clothing"] + tags),
    ]


def logo_tanks(b: Builder):
    tags = BASE_TAGS + ["logo", "Tank tops"]
    return [
        b.create("tank", TANK, "FFT Logo Tank - Field Force Apparel",
                 [([c], {"front": (house.tank_front(None, c, TANK_SIZE), 1),
                         "back": (house.tank_back_logo(c, TANK_SIZE), 1)}) for c in LOGO_TANK_COLORS],
                 ["Men's Clothing"] + tags),
        b.create("tank", WTANK, "FFT Logo Women's Racerback Tank - Field Force Apparel",
                 [([c], {"front": (house.tank_front(None, c, WTANK_FRONT, logo_w=760, cx_off=600, top_frac=0.0), 1),
                         "back": (house.tank_back_logo(c, WTANK_BACK, top_frac=0.2, height_frac=0.36), 1)})
                  for c in LOGO_WTANK_COLORS], ["Women's Clothing"] + tags),
    ]


def logo_line(b: Builder):
    tags = BASE_TAGS + ["logo"]
    out = []
    out.append(b.create("tee", TEE, "FFT Logo Tee - Field Force Apparel",
                        [([c], {"front": (house.tee_front(None, c), house.TEE_SCALE),
                                "back": (house.tee_back_logo(c), house.TEE_SCALE)}) for c in LOGO_TEE_COLORS],
                        ["Men's Clothing", "T-shirts", "Women's Clothing", "Regular fit", "Crew neck"] + tags, neck=True))
    out.append(b.create("hoodie", HOODIE, "FFT Logo Hoodie - Field Force Apparel",
                        [([c], {"front": (house.hoodie_front(None, c), 1), "back": (house.hoodie_back_logo(c), 1)})
                         for c in LOGO_HOODIE_COLORS], ["Hoodies", "Sweatshirts"] + tags))
    out.append(b.create("pants", PANTS, "FFT Logo Sweatpants",
                        [([c], {"left_leg_front": (house.leg_logo(None, c), 1)}) for c in PANTS_COLORS],
                        ["Sweatpants", "Joggers"] + tags))
    out.append(b.create("cap", CAP, "FFT Logo Dad Cap",
                        [([c], {"front": (house.hat_front(c), 1)}) for c in CAP_COLORS],
                        ["Hats", "Dad hats", "Embroidery"] + tags))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=0)
    ap.add_argument("--mos")
    ap.add_argument("--logo-line", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--add-tanks", action="store_true", help="add tank tops to designs already in the catalog")
    a = ap.parse_args()
    today = dt.date.today().isoformat()
    api = None if a.dry_run else Printify()
    catalog = load_catalog()
    designs = json.loads((DATA / "mos_designs.json").read_text())
    used = {e.get("mos") for e in catalog if e.get("line") == "mos"}
    todo = [d for d in designs if d["mos"] == a.mos] if a.mos else [d for d in designs if d["mos"] not in used][: a.count]
    if a.logo_line:
        print("Logo collection")
        b = Builder(api, ROOT / "out" / today / "logo")
        prods = logo_line(b)
        if api:
            catalog.append({"line": "logo", "date": today, "products": prods})
            save_catalog(catalog)
    for d in todo:
        print(f"MOS {d['mos']}: {' '.join(d['lines'])} / {d['job']}")
        b = Builder(api, ROOT / "out" / today / d["mos"])
        prods = mos_products(b, d)
        if api:
            catalog.append({"line": "mos", "mos": d["mos"], "date": today, "products": prods})
            save_catalog(catalog)
    if a.add_tanks:
        for e in catalog:
            if any(p["kind"] == "tank" for p in e["products"]):
                continue
            if e.get("line") == "logo":
                print("Logo tanks"); e["products"] += logo_tanks(Builder(api, ROOT / "out" / today / "logo-tanks"))
            elif e.get("line") == "mos":
                d = next(x for x in designs if x["mos"] == e["mos"])
                print(f"Tanks for MOS {d['mos']}"); e["products"] += mos_tanks(Builder(api, ROOT / "out" / today / f"{d['mos']}-tanks"), d)
            if api:
                save_catalog(catalog)
        return
    if not a.logo_line and not todo:
        print("No unused MOS designs left: add more to data/mos_designs.json")


if __name__ == "__main__":
    main()
