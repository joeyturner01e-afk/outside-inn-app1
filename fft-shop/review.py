"""Build the design review page (review/index.html + review/img/*.jpg).

Pulls each draft's default Printify mockup, current prices and costs, and lays
them out grouped by slogan. Publish the review/ folder as an artifact.
"""
from __future__ import annotations

import html
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from printify import Printify  # noqa: E402

OUT = ROOT / "review"
IMG = OUT / "img"
SLOGANS = {s["id"]: s for s in json.loads((ROOT / "data" / "slogans.json").read_text())}
AUD = {"veterans": "Veterans & active duty", "families": "Military families", "fitness": "Tactical fitness"}


def fetch_img(url: str, dest: Path, width: int = 640) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "ffsc-shop/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        im = Image.open(io.BytesIO(r.read())).convert("RGB")
    im.thumbnail((width, width))
    im.save(dest, "JPEG", quality=82, optimize=True)


def money(c: int) -> str:
    return f"${c / 100:,.2f}"


def main():
    api = Printify()
    catalog = json.loads((ROOT / "data" / "catalog.json").read_text())
    IMG.mkdir(parents=True, exist_ok=True)
    groups = []
    MOS = {d["mos"]: d for d in json.loads((ROOT / "data" / "mos_designs.json").read_text())}
    for e in reversed(catalog):  # newest first
        if e.get("line") == "mos":
            d = MOS[e["mos"]]
            s = {"lines": [f'{e["mos"]} \u00b7'] + d["lines"], "sub": d["job"]}
            e = {**e, "slogan_id": e["mos"], "audience": "House style \u00b7 MOS"}
        elif e.get("line") == "logo":
            s = {"lines": ["Logo collection"], "sub": "FIELD FORCE APPAREL"}
            e = {**e, "slogan_id": "logo", "audience": "House style \u00b7 logo only"}
        else:
            s = SLOGANS.get(e["slogan_id"], {"lines": [e["slogan_id"]], "sub": ""})
            e = {**e, "audience": "earlier style (not your house look)"}
        cards = []
        for p in e["products"]:
            pr = api.get_product(p["printify_id"])
            en = [v for v in pr["variants"] if v["is_enabled"]]
            dv = next((v["id"] for v in en if v.get("is_default")), en[0]["id"])
            imgs = ([i for i in pr["images"] if i.get("is_default") and dv in i["variant_ids"]]
                    or [i for i in pr["images"] if i.get("is_default")] or pr["images"][:1])
            fn = f"{p['printify_id']}.jpg"
            if imgs and not (IMG / fn).exists():
                fetch_img(imgs[0]["src"], IMG / fn)
            has_back = any(ph["position"] == "back" and ph["images"] for pa in pr["print_areas"] for ph in pa["placeholders"])
            back = [i for i in pr["images"] if has_back and i.get("position") == "back" and dv in i["variant_ids"]]
            bfn = f"{p['printify_id']}-back.jpg"
            if back and not (IMG / bfn).exists():
                fetch_img(back[0]["src"], IMG / bfn)
            profit = [v["price"] - v["cost"] for v in en]
            colors = sorted({o["title"] for o in next((x["values"] for x in pr["options"] if x["type"] == "color"), [])
                             if any(o["id"] in v["options"] for v in en)})
            cards.append({
                "img": f"img/{fn}" if imgs else "", "back": f"img/{bfn}" if back else "", "title": pr["title"].split(" | ")[0].replace(" - Field Force Apparel", ""),
                "price": money(min(v["price"] for v in en)) + ("" if len({v['price'] for v in en}) == 1 else "+"),
                "profit": f"{money(min(profit))}–{money(max(profit))}", "colors": ", ".join(colors),
                "status": "Published" if pr.get("external") else "Draft", "id": pr["id"],
            })
        groups.append({"date": e["date"], "aud": AUD.get(e["audience"], e["audience"]),
                       "name": " ".join(s["lines"]), "sub": s["sub"], "id": e["slogan_id"], "cards": cards})
    n = sum(len(g["cards"]) for g in groups)
    drafts = sum(c["status"] == "Draft" for g in groups for c in g["cards"])
    data = json.dumps(groups).replace("</", "<\\/")
    page = TEMPLATE.replace("__DATA__", data).replace("__N__", str(n)).replace("__D__", str(drafts)) \
                   .replace("__S__", str(len(groups)))
    (OUT / "index.html").write_text(page)
    print(f"review/index.html: {len(groups)} designs, {n} products, {drafts} drafts")


TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Field Force Supply Company design review</title>
<meta name="claude:search" content="A review board for new military-themed apparel designs, showing product mockups of tees, hoodies, sweatpants and caps grouped by slogan, with price, profit per item, garment colors and draft status. It looks like a field-issue catalog in olive drab and tan with stencil lettering.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Oswald:wght@500;700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#e9e2cf,#1c2016);--card:light-dark(#f6f1e4,#262b1e);--ink:light-dark(#20240f,#e6dcc2);--mute:light-dark(#5c5a45,#a9a284);--od:#3f4a22;--tan:#d9c29a;--red:#a3202f;--line:light-dark(#cbbf9f,#3a4030)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
header{background:var(--od);color:var(--tan);padding:40px 20px 30px}
.w{max-width:1240px;margin:0 auto;padding:0 4px}
h1{font:400 clamp(34px,6vw,52px)/1.05 'Black Ops One',Impact,sans-serif;margin:0 0 10px}
header p{margin:0;max-width:62ch;color:#e8dcc0}
.stats{display:flex;flex-wrap:wrap;gap:28px;margin-top:22px}
.stats b{display:block;font:700 34px/1 Oswald,sans-serif;color:#fff}
.stats span{font-size:14px;color:#cfc19c}
main{padding:24px 16px 60px}
section{margin:0 0 44px}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;border-bottom:3px solid var(--od);padding-bottom:8px;margin-bottom:16px}
:root[data-theme=dark] .hd,.hd{border-color:light-dark(var(--od),var(--tan))}
h2{font:400 clamp(24px,3.4vw,32px)/1.1 'Black Ops One',Impact,sans-serif;margin:0}
.sub{font:500 15px Oswald,sans-serif;color:var(--red)}
.meta{font-size:14px;color:var(--mute);margin-left:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:16px}
.c{background:var(--card);border:1px solid var(--line);border-radius:6px;overflow:hidden;display:flex;flex-direction:column}
.c img{width:100%;aspect-ratio:1;object-fit:cover;background:#fff;display:block}.c img+img{border-top:1px solid var(--line)}
.b{padding:12px 14px 14px;display:grid;gap:4px;font-size:14px}
.t{font:700 17px/1.2 Oswald,sans-serif}
.row{display:flex;justify-content:space-between;gap:8px}
.row span:first-child{color:var(--mute)}
.pill{justify-self:start;font:600 13px Inter,sans-serif;padding:2px 9px;border-radius:99px;background:var(--tan);color:#2b2a18}
.pill.pub{background:var(--od);color:var(--tan)}
.col{color:var(--mute);font-size:13px}
.how{background:var(--card);border-left:6px solid var(--red);padding:16px 18px;border-radius:4px;max-width:820px}
.how p{margin:6px 0}
code{font-size:14px;overflow-wrap:anywhere}
</style></head><body>
<header><div class="w">
<h1>Field Force Supply Company design review</h1>
<p>New Field Force Supply Company designs in your house style: logo and MOS code on the chest, slogan on the back. They are set up in Printify as drafts. Nothing here is live in the Shopify store until you approve it.</p>
<div class="stats"><div><b>__S__</b><span>designs</span></div><div><b>__N__</b><span>products</span></div><div><b>__D__</b><span>waiting for approval</span></div></div>
</div></header>
<main><div class="w">
<div class="how"><p><strong>To approve:</strong> tell Claude which designs to publish, for example "publish Earned Not Given" or "publish everything except the sweatpants".</p>
<p><strong>To change:</strong> name the design and what to change, such as the slogan, colors, price or style.</p></div>
<div id="list" style="margin-top:32px"></div>
</div></main>
<script>
{
const G=__DATA__;
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.getElementById('list').innerHTML=G.map(g=>`<section><div class="hd"><h2>${e(g.name)}</h2><span class="sub">${e(g.sub)}</span><span class="meta">${e(g.aud)} · added ${e(g.date)}</span></div>
<div class="grid">${g.cards.map(c=>`<article class="c">${c.img?`<img src="${e(c.img)}" alt="${e(c.title)} mockup" loading="lazy">`:''}
${c.back?`<img src="${e(c.back)}" alt="${e(c.title)} back" loading="lazy">`:''}
<div class="b"><div class="t">${e(c.title)}</div>
<div class="row"><span>Price</span><span>${e(c.price)}</span></div>
<div class="row"><span>Profit per sale</span><span>${e(c.profit)}</span></div>
<div class="col">${e(c.colors)}</div>
<span class="pill ${c.status==='Published'?'pub':''}">${e(c.status)}</span></div></article>`).join('')}</div></section>`).join('');
}
</script>
</body></html>
"""

if __name__ == "__main__":
    main()
