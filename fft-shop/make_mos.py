"""Create Field Force Supply Company house-style products in Printify as unpublished drafts.

    python make_mos.py --count 2 --plan   # read the shop only, list what a run would create (no writes)
    python make_mos.py --count 2          # next 2 unused MOS designs (tee, hoodie, sweatpants, cap, 2 tanks each)
    python make_mos.py --mos 0331         # one specific MOS
    python make_mos.py --logo-line        # the logo-only collection (skips what already exists)
    add --dry-run to render art into out/ without touching Printify
    add --listing FILE to check against a saved Printify product list instead of the live shop

Products already in the shop are found by job code + product blueprint, not by title, so
renamed products (e.g. the old "FFT ..." titles, now without "FFT") are still recognized
and never re-created. See house.py for the art. Nothing is published.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

import house  # noqa: E402
from printify import Printify, PrintifyError  # noqa: E402

DATA = ROOT / "data"
REF = json.loads((DATA / "house_reference.json").read_text())
CATALOG = DATA / "catalog.json"
MARKUP = 1.25  # the original tees were cost x 1.25; still used for hoodies, pants, caps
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
# every MOS gets the same products in the same colors; only the number and slogan change
SERIES_TEE = ["Black", "Military Green", "Navy", "Sand"]
SERIES_HOODIE = ["Black", "Military Green", "Navy", "Sand"]
SERIES_TANK = ["Black", "Navy", "Forest Green", "Sport Grey"]
SERIES_WTANK = ["Solid Black", "Solid Midnight Navy", "Solid Military Green", "Heather Grey"]
LOGO_TEE_COLORS = ["Black", "Military Green", "Navy", "Sand", "Sport Grey"]
LOGO_HOODIE_COLORS = ["Black", "Military Green", "Navy", "Sand", "Charcoal"]

BRAND = "Field Force Supply Company"
DISCLAIMER = ("<p><em>Field Force Supply Company is an independent, veteran-owned brand. Not affiliated with or endorsed by the "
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
BASE_TAGS = [BRAND, "Field Force Apparel", "military", "veteran owned", "USMC MOS", "Unisex"]


def load_catalog():
    return json.loads(CATALOG.read_text()) if CATALOG.exists() else []


def save_catalog(c):
    CATALOG.write_text(json.dumps(c, indent=2) + "\n")


def title_case(lines):
    small = {"the", "a", "an", "of", "on", "in", "at", "to", "for", "and"}
    words = " ".join(lines).lower().split()
    return " ".join(w if (i and w in small) else w[:1].upper() + w[1:] for i, w in enumerate(words))


class Builder:
    def __init__(self, api: Printify | None, outdir: Path, existing: "ShopIndex | None" = None, upgrade=False,
                 plan=False, republish=False):
        self.api, self.outdir, self.vcache = api, outdir, {}
        self.existing = existing if existing is not None else ShopIndex([])
        self.upgrade = upgrade      # re-apply art/colors to products already in the shop
        self.plan = plan            # only report what would be created; no uploads, no writes
        self.republish = republish  # --upgrade only: push updated live products to Shopify
        self.planned = []
        if not plan:
            outdir.mkdir(parents=True, exist_ok=True)

    def variants(self, bp):
        if bp not in self.vcache:
            self.vcache[bp] = self.api.variants(*bp)
        return self.vcache[bp]

    def upload(self, img, name):
        f = self.outdir / name
        img.save(f, optimize=True)
        return self.api.upload_png(str(f), name)["id"] if self.api else None

    def create(self, kind, bp, code, title, groups, tags, neck=False, default_color=None):
        """groups: list of (colors, {position: (PIL image, scale)}).

        `code` is the job code ("0331") or "logo". A product counts as already in the shop when
        one with the same blueprint and code exists, whatever its title says.
        """
        found = self.existing.find(bp[0], code)
        if found and not self.upgrade:   # already in the shop (original tee, renamed product, re-run): keep it
            pid, old_title = found[0]
            extra = f" (+{len(found) - 1} more)" if len(found) > 1 else ""
            print(f"  {title:<58} already in shop as \"{old_title}\" -> {pid}{extra}")
            return {"kind": kind, "title": old_title, "printify_id": pid}
        if self.plan:
            print(f"  {title:<58} {'WOULD UPDATE ' + found[0][0] if found else 'WOULD CREATE'}")
            self.planned.append(title)
            return {"kind": kind, "title": title, "plan": True}
        if self.upgrade and len(found) > 1:
            raise SystemExit(f"{title}: {len(found)} products match blueprint {bp[0]} + {code}; "
                             f"upgrade one by hand: {[f[0] for f in found]}")
        print_areas, enabled = [], []
        for colors, placements in groups:
            phs = []
            for pos, (img, scale) in placements.items():
                slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
                iid = self.upload(img, f"{slug}-{pos}-{colors[0].replace(' ', '')}.png")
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
        if found:   # upgrade in place: same product, new colors/art
            pid = found[0][0]
            old = self.api.get_product(pid)
            body["variants"] = [{"id": v["id"], "price": v["price"], "is_enabled": v["id"] in enabled,
                                 "is_default": v["id"] == default_id} for v in old["variants"]]
            body["print_areas"] = [{**pa, "placeholders": [p for p in pa["placeholders"] if p["position"] != "neck"]}
                                   for pa in print_areas]
            # Printify wants every variant (disabled ones too) listed in some print area
            rest = [v["id"] for v in old["variants"] if v["id"] not in enabled]
            body["print_areas"][0] = {**body["print_areas"][0], "variant_ids": body["print_areas"][0]["variant_ids"] + rest}
            self.api.update_product(pid, {"variants": body["variants"], "print_areas": body["print_areas"]})
            prod = self.api.get_product(pid)
            fix = [{"id": v["id"], "price": price_for(kind, v["cost"])} for v in prod["variants"] if v["is_enabled"]]
            self.api.update_product(pid, {"variants": fix})
            live = bool(prod.get("external"))
            if live and self.republish:
                self.api.publish(pid)   # was already approved and live; push the update to Shopify
            note = " (republished)" if live and self.republish else " (live: not republished, use --republish)" if live else ""
            print(f"  {title:<58} upgraded to {len(fix)} variants{note} -> {pid}")
            return {"kind": kind, "title": title, "printify_id": pid}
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


# Titles match the shop's current naming (the brand prefix was dropped when "FFT" was retired).
# They are only used for new products; existing ones are matched by blueprint + job code.
def mos_titles(d):
    name = d.get("name") or title_case(d["lines"]).replace(".", "")
    m = d["mos"]
    return {"tee": f"{name} Tee - {m}", "hoodie": f"{name} Hoodie - {m}", "pants": f"{m} Sweatpants",
            "cap": f"{m} Dad Cap", "tank": f"{name} Tank - {m}", "wtank": f"{name} Women's Racerback Tank - {m}"}


SERIES_BLUEPRINTS = [TEE[0], HOODIE[0], PANTS[0], CAP[0], TANK[0], WTANK[0]]


class ShopIndex:
    """Products in the Printify shop, keyed by (blueprint id, job code or "logo").

    The job code comes from a "MOS 1234" tag or a 4-digit code in the title (only codes in
    data/mos_designs.json count). Logo-line products are those tagged "logo" or titled
    "... Logo ..." with no job code. Titles can change; blueprint + code doesn't.
    """

    def __init__(self, products, codes=()):
        self.codes, self.index, self.count = set(codes), {}, 0
        for p in products:
            self.add(p)

    def keys_for(self, p):
        tags = p.get("tags") or []
        found = {t.split()[1] for t in tags if re.fullmatch(r"MOS \d{4}", t.strip())}
        found |= {c for c in re.findall(r"(?<!\d)(\d{4})(?!\d)", p.get("title", "")) if c in self.codes}
        if not found and ("logo" in tags or re.search(r"\blogo\b", p.get("title", ""), re.I)):
            found = {"logo"}
        return [(p.get("blueprint_id"), c) for c in found]

    def add(self, p):
        self.count += 1
        for k in self.keys_for(p):
            self.index.setdefault(k, []).append((p["id"], p.get("title", "")))

    def find(self, blueprint_id, code):
        return self.index.get((blueprint_id, code), [])

    def has(self, blueprint_id, code):
        return bool(self.find(blueprint_id, code))


def mos_products(b: Builder, d: dict, skip=()):
    mos, lines, job = d["mos"], d["lines"], d["job"]
    name = d.get("name") or title_case(lines).replace(".", "")
    tags = BASE_TAGS + [f"MOS {mos}", job.title()]
    out = []
    T = mos_titles(d)
    out.append(b.create("tee", TEE, mos, T["tee"],
                        [([c], {"front": (house.tee_front(mos, c), house.TEE_SCALE),
                                "back": (house.tee_back(lines, job, c), house.TEE_SCALE)}) for c in SERIES_TEE],
                        ["Men's Clothing", "T-shirts", "Women's Clothing", "Regular fit", "Crew neck"] + tags, neck=True))
    out.append(b.create("hoodie", HOODIE, mos, T["hoodie"],
                        [([c], {"front": (house.hoodie_front(mos, c), 1),
                                "back": (house.hoodie_back(lines, job, c), 1)}) for c in SERIES_HOODIE],
                        ["Hoodies", "Sweatshirts"] + tags))
    if "pants" not in skip:
        pant_groups = [([c], {"left_leg_front": (house.leg_logo(mos, c), 1)}) for c in PANTS_COLORS]
        out.append(b.create("pants", PANTS, mos, T["pants"], pant_groups, ["Sweatpants", "Joggers"] + tags))
    if "cap" not in skip:
        # front logo only: side-stitched MOS added a second embroidery location (+$12.88 cost)
        cap_groups = [([c], {"front": (house.hat_front(c, mos), 1)}) for c in CAP_COLORS]
        out.append(b.create("cap", CAP, mos, T["cap"], cap_groups, ["Hats", "Dad hats", "Embroidery"] + tags))
    out += mos_tanks(b, d)
    return out


def mos_tanks(b: Builder, d: dict):
    mos, lines, job = d["mos"], d["lines"], d["job"]
    name = d.get("name") or title_case(lines).replace(".", "")
    tags = BASE_TAGS + [f"MOS {mos}", job.title(), "Tank tops"]
    T = mos_titles(d)
    return [
        b.create("tank", TANK, mos, T["tank"],
                 [([c], {"front": (house.tank_front(mos, c, TANK_SIZE), 1),
                         "back": (house.tank_back(lines, job, c, TANK_SIZE), 1)}) for c in SERIES_TANK],
                 ["Men's Clothing"] + tags),
        b.create("tank", WTANK, mos, T["wtank"],
                 [([c], {"front": (house.tank_front(mos, c, WTANK_FRONT, logo_w=760, cx_off=600, top_frac=0.0), 1),
                         "back": (house.tank_back(lines, job, c, WTANK_BACK, top_frac=0.2, cap=330, width_frac=0.62), 1)})
                  for c in SERIES_WTANK],
                 ["Women's Clothing"] + tags),
    ]


def logo_tanks(b: Builder):
    tags = BASE_TAGS + ["logo", "Tank tops"]
    return [
        b.create("tank", TANK, "logo", "Logo Tank - Field Force Apparel",
                 [([c], {"front": (house.tank_front(None, c, TANK_SIZE), 1),
                         "back": (house.tank_back_logo(c, TANK_SIZE), 1)}) for c in LOGO_TANK_COLORS],
                 ["Men's Clothing"] + tags),
        b.create("tank", WTANK, "logo", "Logo Women's Racerback Tank - Field Force Apparel",
                 [([c], {"front": (house.tank_front(None, c, WTANK_FRONT, logo_w=760, cx_off=600, top_frac=0.0), 1),
                         "back": (house.tank_back_logo(c, WTANK_BACK, top_frac=0.2, height_frac=0.36), 1)})
                  for c in LOGO_WTANK_COLORS], ["Women's Clothing"] + tags),
    ]


def logo_line(b: Builder):
    tags = BASE_TAGS + ["logo"]
    out = []
    out.append(b.create("tee", TEE, "logo", "Logo Tee - Field Force Apparel",
                        [([c], {"front": (house.tee_front(None, c), house.TEE_SCALE),
                                "back": (house.tee_back_logo(c), house.TEE_SCALE)}) for c in LOGO_TEE_COLORS],
                        ["Men's Clothing", "T-shirts", "Women's Clothing", "Regular fit", "Crew neck"] + tags, neck=True))
    out.append(b.create("hoodie", HOODIE, "logo", "Logo Hoodie - Field Force Apparel",
                        [([c], {"front": (house.hoodie_front(None, c), 1), "back": (house.hoodie_back_logo(c), 1)})
                         for c in LOGO_HOODIE_COLORS], ["Hoodies", "Sweatshirts"] + tags))
    out.append(b.create("pants", PANTS, "logo", "Logo Sweatpants",
                        [([c], {"left_leg_front": (house.leg_logo(None, c), 1)}) for c in PANTS_COLORS],
                        ["Sweatpants", "Joggers"] + tags))
    out.append(b.create("cap", CAP, "logo", "Logo Dad Cap",
                        [([c], {"front": (house.hat_front(c), 1)}) for c in CAP_COLORS],
                        ["Hats", "Dad hats", "Embroidery"] + tags))
    return out


def shop_products(api):
    """Every product in the Printify shop (read-only)."""
    out, page = [], 1
    while True:
        r = api.list_products(page=page, limit=50)
        if not r["data"]:   # Printify's last_page/total are unreliable; page until empty
            return out
        out += r["data"]
        page += 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=0)
    ap.add_argument("--mos")
    ap.add_argument("--logo-line", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="render art into out/ only; never contacts Printify")
    ap.add_argument("--plan", action="store_true",
                    help="read the shop and list what would be created; uploads and creates nothing")
    ap.add_argument("--listing", metavar="FILE",
                    help="use a saved Printify product list (JSON array) instead of reading the live shop; implies --plan")
    ap.add_argument("--upgrade", nargs="*", metavar="MOS",
                    help="re-apply the uniform color series to existing tees/hoodies/tanks of these MOS")
    ap.add_argument("--republish", action="store_true",
                    help="with --upgrade: also push upgraded products that are live to Shopify (owner approval needed)")
    ap.add_argument("--add-tanks", action="store_true", help="add tank tops to designs already in the catalog")
    a = ap.parse_args()
    plan = a.plan or bool(a.listing)
    today = dt.date.today().isoformat()
    api = None if (a.dry_run or a.listing) else Printify()
    catalog = load_catalog()
    designs = json.loads((DATA / "mos_designs.json").read_text())
    codes = [d["mos"] for d in designs]
    if a.listing:
        products = json.loads(Path(a.listing).read_text())
        products = products.get("data", products) if isinstance(products, dict) else products
    else:
        products = shop_products(api) if api else []
    existing = ShopIndex(products, codes)
    if (api or a.listing) and existing.count == 0:
        # an empty listing (wrong shop id, auth problem) would make every product look new
        raise SystemExit("The shop listing came back empty, so nothing was created. Check PRINTIFY_SHOP_ID and the token.")
    if api or a.listing:
        print(f"Shop has {existing.count} products; {len(existing.index)} blueprint + code matches indexed.")
    # a MOS is done when all six of its products are in the shop (checked live, so a lost catalog
    # save can never cause duplicates); designs with an original tee only get the missing products
    done = lambda d: all(existing.has(bp, d["mos"]) for bp in SERIES_BLUEPRINTS)
    todo = [d for d in designs if d["mos"] == a.mos] if a.mos else [d for d in designs if not done(d)][: a.count]
    mk = lambda sub, **kw: Builder(api, ROOT / "out" / today / sub, existing, plan=plan, **kw)
    builders = []
    if a.upgrade:
        for m in a.upgrade:
            d = next(x for x in designs if x["mos"] == m)
            print(f"Upgrade MOS {m}")
            assert not d.get("original_tee"), "original tees keep the owner's art"
            b = mk(f"{m}-upgrade", upgrade=True, republish=a.republish)
            mos_products(b, d, skip=("pants", "cap"))   # pants and caps already come in every color
        return
    if a.logo_line:
        print("Logo collection")
        b = mk("logo")
        builders.append(b)
        prods = logo_line(b)
        if api and not plan:
            catalog.append({"line": "logo", "date": today, "products": prods})
            save_catalog(catalog)
    for d in todo:
        print(f"MOS {d['mos']}: {' '.join(d['lines'])} / {d['job']}")
        if plan and not a.add_tanks:   # quick plan: no art is rendered
            b = mk(d["mos"]); builders.append(b)
            T = mos_titles(d)
            for kind, bp in (("tee", TEE), ("hoodie", HOODIE), ("pants", PANTS), ("cap", CAP),
                             ("tank", TANK), ("wtank", WTANK)):
                b.create(kind, bp, d["mos"], T[kind], [], [])
            continue
        b = mk(d["mos"])
        builders.append(b)
        prods = mos_products(b, d)
        if api and not plan:
            catalog = [e for e in catalog if e.get("mos") != d["mos"]]
            catalog.append({"line": "mos", "mos": d["mos"], "date": today, "products": prods})
            save_catalog(catalog)
    if a.add_tanks:
        for e in catalog:
            if any(p["kind"] == "tank" for p in e["products"]):
                continue
            if e.get("line") == "logo":
                b = mk("logo-tanks"); builders.append(b)
                print("Logo tanks"); e["products"] += logo_tanks(b)
            elif e.get("line") == "mos":
                d = next(x for x in designs if x["mos"] == e["mos"])
                b = mk(f"{d['mos']}-tanks"); builders.append(b)
                print(f"Tanks for MOS {d['mos']}"); e["products"] += mos_tanks(b, d)
            if api and not plan:
                save_catalog(catalog)
    if plan:
        n = sum(len(b.planned) for b in builders)
        print(f"Plan only: {n} new product(s) would be created; nothing was uploaded or changed.")
    if not a.logo_line and not a.add_tanks and not todo:
        print("No unused MOS designs left: add more to data/mos_designs.json")


if __name__ == "__main__":
    main()
