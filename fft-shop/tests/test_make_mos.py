"""Quick checks: python3 tests/test_make_mos.py (no Printify access needed)."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import make_mos as M  # noqa: E402

designs = json.loads((ROOT / "data" / "mos_designs.json").read_text())
codes = [d["mos"] for d in designs]
BAD = re.compile(r"\bFFT\b|tactical", re.I)

# 1. nothing the script writes to a product carries the old name
for d in designs:
    for t in M.mos_titles(d).values():
        assert not BAD.search(t), t
for text in [M.DISCLAIMER, *M.DESC.values(), *M.BASE_TAGS]:
    assert not BAD.search(text), text

# 2. existing products are found by blueprint + job code, whatever their title
shop = [
    {"id": "a", "title": "Guns Up Tee - 0331", "blueprint_id": 6, "tags": ["MOS 0331"]},
    {"id": "b", "title": "FFT Guns Up Hoodie - 0331", "blueprint_id": 77, "tags": []},   # old copy
    {"id": "c", "title": "0331 Sweatpants", "blueprint_id": 1398, "tags": []},
    {"id": "d", "title": "Steel on Target Tee - 1812", "blueprint_id": 6, "tags": []},   # original tee, no MOS tag
    {"id": "e", "title": "7314 Beanie", "blueprint_id": 1554, "tags": []},              # not a dad cap
    {"id": "f", "title": "Logo Dad Cap", "blueprint_id": 1447, "tags": ["logo"]},
    {"id": "g", "title": "Tripping Pipe Performance Tee - Roughneck", "blueprint_id": 1121, "tags": []},
]
ix = M.ShopIndex(shop, codes)
assert ix.has(6, "0331") and ix.has(77, "0331") and ix.has(1398, "0331")
assert not ix.has(1447, "0331") and not ix.has(880, "0331")
assert ix.has(6, "1812")
assert not ix.has(1447, "7314")
assert ix.has(1447, "logo")

# 3. plan mode never uploads or creates
b = M.Builder(None, ROOT / "out" / "test", ix, plan=True)
r = b.create("tee", M.TEE, "0331", "Guns Up Tee - 0331", [], [])
assert r["printify_id"] == "a"
r = b.create("cap", M.CAP, "0331", "0331 Dad Cap", [], [])
assert r.get("plan") and b.planned == ["0331 Dad Cap"]
print("ok")
