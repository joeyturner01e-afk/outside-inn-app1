"""Make a batch of new Field Force Supply Company designs and (optionally) add them to Printify as drafts.

    python make_batch.py --count 2                 # render only, into out/<date>/
    python make_batch.py --count 2 --upload        # render + create Printify drafts
    python make_batch.py --slogan ruck-up --upload # a specific slogan

Picks slogans from data/slogans.json that are not yet in data/catalog.json,
rotating across audiences (veterans, families, fitness). Drafts are never
published here; publishing to Shopify is a separate, owner-approved step.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import zlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

import designs  # noqa: E402
from printify import Printify  # noqa: E402

DATA = ROOT / "data"
BRAND = json.loads((DATA / "brand.json").read_text())
CATALOG_PATH = DATA / "catalog.json"

GARMENT_HEX = {  # approximate, for local previews only
    "Military Green": "#5B5E3C", "Army": "#5F5844", "Olive": "#5D5B3A", "Heather Olive": "#6E6B4F",
    "Black": "#151515", "Brown": "#4A3A2C", "Navy": "#1F2A44", "Natural": "#ECE4D2", "Soft Cream": "#EFE6D0",
    "Charcoal": "#3A3B3D", "Forest Green": "#2C4234", "Sand": "#C8B48C", "Sport Grey": "#9A9A9A",
    "Spruce": "#2F3A2C", "Green Camo": "#5A5E3E", "Khaki": "#BCA67E", "Stone": "#CFC6B0",
}

AUDIENCE_TAGS = {
    "veterans": ["veteran", "veteran gift", "military veteran", "patriotic"],
    "families": ["military family", "military mom", "military spouse", "deployment gift"],
    "fitness": ["tactical fitness", "gym", "workout", "military motivation"],
}

DESCRIPTIONS = {
    "tee": "<p>Soft, lightweight Bella+Canvas 3001 jersey tee printed with a worn-in, field-issue look.</p>"
           "<ul><li>100% combed ring-spun cotton (heathers are blends)</li><li>Retail fit, side-seamed</li>"
           "<li>Printed and shipped from the USA</li></ul>",
    "hoodie": "<p>Gildan 18500 heavy blend hoodie for early mornings, ruck marches and cold bleachers.</p>"
              "<ul><li>50% cotton / 50% polyester fleece</li><li>Double-lined hood, kangaroo pocket</li>"
              "<li>Printed and shipped from the USA</li></ul>",
    "sweatpants": "<p>Gildan 18200 fleece sweatpants with a vertical leg print.</p>"
                  "<ul><li>Cotton/poly fleece</li><li>Elastic waistband with drawcord</li>"
                  "<li>Printed and shipped from the USA</li></ul>",
    "hat": "<p>Classic low-profile dad cap with an adjustable strap.</p>"
           "<ul><li>100% cotton twill</li><li>Unstructured, curved bill</li><li>One size fits most</li></ul>",
}


def load_catalog() -> list[dict]:
    return json.loads(CATALOG_PATH.read_text()) if CATALOG_PATH.exists() else []


def save_catalog(cat: list[dict]) -> None:
    CATALOG_PATH.write_text(json.dumps(cat, indent=2) + "\n")


def title_case(lines: list[str]) -> str:
    small = {"the", "a", "an", "of", "on", "in", "at", "to", "for", "and"}
    words = " ".join(lines).replace("  ", " ").lower().split()
    out = [w if (i and w in small) else (w[0].upper() + w[1:] if w[0].isalpha() else w) for i, w in enumerate(words)]
    return " ".join(out).replace("Pt ", "PT ")


def pick_slogans(count: int, only: str | None) -> list[dict]:
    slogans = json.loads((DATA / "slogans.json").read_text())
    if only:
        return [s for s in slogans if s["id"] == only]
    used = {c["slogan_id"] for c in load_catalog()}
    fresh = [s for s in slogans if s["id"] not in used]
    # rotate audiences so each batch mixes veterans / families / fitness
    by_aud: dict[str, list] = {}
    for s in fresh:
        by_aud.setdefault(s["audience"], []).append(s)
    picked, order = [], sorted(by_aud, key=lambda a: -len(by_aud[a]))
    while len(picked) < count and any(by_aud.values()):
        for a in order:
            if by_aud[a] and len(picked) < count:
                picked.append(by_aud[a].pop(0))
    return picked


def margin_price(cost: int, target: int, min_profit: int) -> int:
    price = max(target, cost + min_profit)
    return int(math.ceil((price + 1) / 100.0) * 100) - 1  # round up to x.99


def build(slogan: dict, product: str, outdir: Path, api: Printify | None, variant_cache: dict) -> dict:
    cfg = BRAND["products"][product]
    seed = zlib.crc32(f"{slogan['id']}:{product}".encode()) % 10_000
    result = {"product": product, "files": [], "previews": []}
    groups = []
    for g in cfg["color_groups"]:
        art = designs.render(slogan, product, g["ink"], g["accent"], seed=seed)
        f = outdir / f"{product}-{g['ink']}.png"
        art.save(f, optimize=True)
        prev = outdir / f"{product}-{g['ink']}-preview.jpg"
        designs.mockup(art, GARMENT_HEX.get(g["colors"][0], "#444444"), product).save(prev, quality=85)
        result["files"].append(str(f.relative_to(ROOT)))
        result["previews"].append(str(prev.relative_to(ROOT)))
        groups.append((g, f))
    if not api:
        return result

    key = (cfg["blueprint_id"], cfg["print_provider_id"])
    if key not in variant_cache:
        variant_cache[key] = api.variants(*key)
    variants = variant_cache[key]
    print_areas, enabled = [], []
    for g, f in groups:
        ids = [v["id"] for v in variants if v["options"].get("color") in g["colors"]]
        if not ids:
            continue
        up = api.upload_png(str(f), f"ffsc-{slogan['id']}-{f.name}")
        print_areas.append({"variant_ids": ids, "placeholders": [
            {"position": cfg["position"], "images": [{"id": up["id"], "x": 0.5, "y": 0.5, "scale": 1, "angle": 0}]}]})
        enabled += ids
    # main mockup: first color of the first group, size M if it has sizes
    first = cfg["color_groups"][0]["colors"]
    cands = [v for v in variants if v["id"] in enabled and v["options"].get("color") == first[0]]
    default_id = next((v["id"] for v in cands if v["options"].get("size") == "M"), cands[0]["id"] if cands else None)
    name = title_case(slogan["lines"])
    body = {
        "title": f"{name} {cfg['name']} | Field Force Supply Company",
        "description": f"<p><strong>{name}.</strong> {slogan['sub'].capitalize()}.</p>" + DESCRIPTIONS[product]
                       + "<p><em>Field Force Supply Company is an independent, veteran-owned brand and is not affiliated with or endorsed by the "
                         "U.S. Department of Defense or any branch of the U.S. Armed Forces.</em></p>",
        "blueprint_id": cfg["blueprint_id"],
        "print_provider_id": cfg["print_provider_id"],
        "variants": [{"id": i, "price": cfg["price_cents"], "is_enabled": True, "is_default": i == default_id}
                     for i in enabled],
        "print_areas": print_areas,
        "tags": ["Field Force Supply Company", "military", cfg["name"]] + AUDIENCE_TAGS.get(slogan["audience"], []),
    }
    prod = api.create_product(body)
    # make sure every variant clears the minimum profit over Printify's cost
    fix = []
    for v in prod.get("variants", []):
        if v.get("is_enabled"):
            p = margin_price(v["cost"], cfg["price_cents"], cfg["min_profit_cents"])
            if p != v["price"]:
                fix.append({"id": v["id"], "price": p})
    if fix:
        api.update_product(prod["id"], {"variants": fix})
    result.update(printify_id=prod["id"], title=body["title"],
                  cost_range=[min(v["cost"] for v in prod["variants"] if v["is_enabled"]),
                              max(v["cost"] for v in prod["variants"] if v["is_enabled"])],
                  repriced=len(fix))
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", type=int, default=2, help="number of new slogans in this batch")
    ap.add_argument("--products", default="tee,hoodie,sweatpants,hat")
    ap.add_argument("--slogan", help="render one specific slogan id")
    ap.add_argument("--upload", action="store_true", help="create unpublished Printify drafts")
    args = ap.parse_args()

    today = dt.date.today().isoformat()
    slogans = pick_slogans(args.count, args.slogan)
    if not slogans:
        print("No unused slogans left: add more to data/slogans.json")
        return
    api = Printify() if args.upload else None
    cache: dict = {}
    catalog = load_catalog()
    for s in slogans:
        outdir = ROOT / "out" / today / s["id"]
        outdir.mkdir(parents=True, exist_ok=True)
        entry = {"slogan_id": s["id"], "date": today, "audience": s["audience"], "products": []}
        for product in args.products.split(","):
            r = build(s, product, outdir, api, cache)
            entry["products"].append(r)
            print(f"{s['id']:>22} {product:<10} " + (f"draft {r.get('printify_id')}" if api else "rendered"))
        if api:
            catalog.append(entry)
            save_catalog(catalog)
        (outdir / "entry.json").write_text(json.dumps(entry, indent=2))


if __name__ == "__main__":
    main()
