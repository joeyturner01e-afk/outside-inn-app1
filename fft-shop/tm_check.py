"""Trademark screen for slogans and product names, run before anything is made.

    python tm_check.py                    # screen every design in data/mos_designs.json
    python tm_check.py "SOME SLOGAN" ...  # screen phrases

For each phrase it:
  1. blocks known service marks and protected military phrases (BLOCKLIST below),
  2. searches the USPTO trademark database (tmsearch.uspto.gov) for live marks whose wordmark
     contains the phrase, or that the phrase contains.
Verdicts:
  BLOCK  - on the blocklist, or a live mark in class 25 (clothing) / 35 (retail) / 40 (printing)
           matches the phrase exactly or nearly.
  REVIEW - a live mark contains the phrase in another class, or a live clothing mark is part of
           the phrase. A person should look before it is used.
  CLEAR  - nothing live found. This is a screen, not legal clearance: common-law (unregistered)
           rights, state marks and look-alike spellings are not checked.
Results are saved to data/tm_results.json; make_mos.py refuses designs that are BLOCK or REVIEW
unless data/tm_overrides.json marks them approved by a person.
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RESULTS = ROOT / "data" / "tm_results.json"
OVERRIDES = ROOT / "data" / "tm_overrides.json"
API = "https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch"
CLOTHING = {"IC 025", "IC 035", "IC 040"}

# Service marks, mottos and nicknames the DoD and the services license or protect, plus
# well-known unit mottos. Never print these.
BLOCKLIST = [
    "semper fi", "semper fidelis", "oorah", "ooh rah", "devil dog", "leatherneck", "jarhead",
    "marine corps", "usmc", "marines", "the few the proud", "first to fight", "eagle globe",
    "marine raider", "swift silent deadly", "force recon", "army strong", "be all you can be",
    "this we'll defend", "hooah", "rangers lead the way", "de oppresso liber", "airborne all the way",
    "screaming eagles", "big red one", "anchors aweigh", "forged by the sea", "aim high",
    "fly fight win", "cross into the blue", "semper paratus", "semper supra", "navy seal",
    "green beret", "delta force", "death from above",
]


def norm(s: str) -> str:
    return " ".join(re.sub(r"[^a-z0-9 ]+", " ", s.lower()).split())


def search(phrase: str, size: int = 100) -> list[dict]:
    body = {"query": {"bool": {"must": [{"query_string": {"query": f'"{phrase}"', "default_operator": "AND",
                                                         "fields": ["wordmark"]}}]}},
            "size": size, "_source": ["wordmark", "alive", "internationalClass", "ownerName", "statusDescription"]}
    req = urllib.request.Request(API, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                d = json.loads(r.read())
            return [{"serial": h["id"], **h["source"]} for h in d["hits"]["hits"]]
        except Exception:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"USPTO search failed for {phrase!r}")


def screen(phrase: str) -> dict:
    p = norm(phrase)
    hits = [b for b in BLOCKLIST if re.search(rf"\b{re.escape(b)}\b", p)]
    if hits:
        return {"phrase": phrase, "verdict": "BLOCK", "why": f"protected phrase: {', '.join(hits)}", "marks": []}
    live = [m for m in search(p) if m.get("alive")]
    marks, verdict, why = [], "CLEAR", "no live registered or pending mark contains this phrase"
    for m in live:
        wm = norm(m.get("wordmark") or "")
        classes = set(m.get("internationalClass") or [])
        clothing = bool(classes & CLOTHING)
        close = p in wm and len(wm) <= len(p) + 4   # the mark is essentially the phrase
        marks.append({"serial": m["serial"], "wordmark": m.get("wordmark"), "classes": sorted(classes),
                      "owner": (m.get("ownerName") or [""])[0], "status": m.get("statusDescription")})
        if clothing and close:
            verdict, why = "BLOCK", f"live clothing/retail mark: {m.get('wordmark')} (serial {m['serial']})"
        elif verdict != "BLOCK":
            verdict, why = "REVIEW", f"live mark contains it: {m.get('wordmark')} (serial {m['serial']})"
    return {"phrase": phrase, "verdict": verdict, "why": why, "marks": marks[:10]}


def load_results() -> dict:
    return json.loads(RESULTS.read_text()) if RESULTS.exists() else {}


def allowed(phrase: str) -> tuple[bool, str]:
    """Used by make_mos.py: may this phrase go on a product?"""
    over = json.loads(OVERRIDES.read_text()) if OVERRIDES.exists() else {}
    if phrase in over:
        return bool(over[phrase].get("approved")), f"override: {over[phrase].get('note', '')}"
    r = load_results().get(phrase) or screen(phrase)
    return r["verdict"] == "CLEAR", f"{r['verdict']}: {r['why']}"


def main():
    phrases = sys.argv[1:]
    if not phrases:
        for d in json.loads((ROOT / "data" / "mos_designs.json").read_text()):
            phrases.append(" ".join(d["lines"]))
    results = load_results()
    today = dt.date.today().isoformat()
    for ph in phrases:
        r = screen(ph)
        r["checked"] = today
        results[ph] = r
        if r["verdict"] != "CLEAR":
            print(f"{r['verdict']:<6} {ph:<34} {r['why']}")
        time.sleep(0.3)
    RESULTS.write_text(json.dumps(results, indent=1) + "\n")
    v = [results[p]["verdict"] for p in phrases]
    print(f"\n{len(phrases)} checked: {v.count('CLEAR')} clear, {v.count('REVIEW')} review, {v.count('BLOCK')} block")


if __name__ == "__main__":
    main()
