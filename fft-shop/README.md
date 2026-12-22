# Field Force Supply Company design studio

Generates military-themed apparel designs and adds them to the Field Force Supply Company Printify shop
(linked to Shopify) as **unpublished drafts** for the owner to approve.

| File | What it does |
|------|--------------|
| `data/brand.json` | Palette, ink/thread colors, product line (Printify blueprint, provider, colors, price, min profit) |
| `data/slogans.json` | Slogan bank. Add new ones here; each is used once |
| `data/catalog.json` | Every design already made, with its Printify product ids |
| `designs.py` | Renders print-ready PNGs (stencil, patch, dog tag, field order layouts; hats; leg prints) |
| `house.py` | **House style** (matches the live products): logo + MOS on the chest, slogan + job title on the back |
| `make_mos.py` | **Main script.** Next unused MOS designs from `data/mos_designs.json` -> tee, hoodie, sweatpants, cap drafts; `--logo-line` for logo-only products |
| `brand/` | `logo-mask-ff.png` (spearhead with FF under it: the current logo), old `logo-mask.png` (FFT, retired) |
| `tm_check.py` | **Trademark screen.** Blocklist of protected military phrases + live USPTO search for every slogan; `make_mos.py` skips anything not CLEAR |
| `data/mos_designs.json` | MOS design bank: code, two-line slogan, job title, tee color |
| `make_batch.py` | Older generic style (stencil/patch layouts); not the house look |
| `review.py` | Builds `review/` (page of Printify mockups) to publish for approval |
| `printify.py` | Small Printify API client; `publish()` only after the owner approves |

```bash
PRINTIFY_SHOP_ID=29316753 python make_mos.py --count 2 --dry-run   # render only, into out/
PRINTIFY_SHOP_ID=29316753 python make_mos.py --count 2             # create drafts
PRINTIFY_SHOP_ID=29316753 python review.py                          # rebuild review/
```

## House style

| | |
|---|---|
| Tee | Gildan 5000 (blueprint 6), Printify Choice (99), one garment color per design |
| Hoodie / sweatpants / cap | Gildan 18500 (77) / Gildan 18200 (1398) / Yupoong dad cap (1447), all Printify Choice |
| Front | Spearhead with FF under it, MOS code under it, left chest. Tan #CDBB91 on dark, #111111 on light garments |
| Back | Two-line slogan in Barlow Condensed ExtraBold, job title in wide tracking. Cream #E6E0D0 on dark |
| Titles | `<Slogan> Tee - <MOS>`, `<Slogan> Hoodie - <MOS>`, `<MOS> Sweatpants`, `<MOS> Dad Cap` (never "FFT" or "Tactical") |
| Brand | Tag `Field Force Supply Company`; back taglines read FIELD FORCE SUPPLY CO. |
| Price | Tees: cost + $9 rounded up to .99 ($24.99 S-XL). Hoodies, sweatpants, caps: cost x 1.25 |
| Tanks | Gildan 5200 unisex (880) and Next Level 1533 women's racerback (18), Printify Choice; same chest logo + back slogan, priced like tees |
| Caps | One embroidery location only (front): logo, with the MOS code under it on MOS caps |

## Rules

- Run `python tm_check.py` after adding slogans. BLOCK = a live USPTO mark for clothing/retail matches;
  REVIEW = a live mark contains the phrase. Both are skipped unless a person approves them in
  `data/tm_overrides.json` after their own search. CLEAR is a screen, not legal clearance.

- MOS codes and job titles only; no official branch names, seals, Eagle Globe and Anchor,
  rank or unit emblems, or trademarked service slogans ("Semper Fi", "Oorah", etc.).
  Every description carries a non-affiliation line.
- Cap embroidery snaps to Printify's nearest thread: house.THREAD colors are tested.
- Printify won't reuse the shop's neck-label text layer, so new tees have no neck label.
- Nothing is published to Shopify without the owner's explicit approval.

Fonts (`fonts/`) are SIL Open Font License (Google Fonts via Fontsource).

## MOS series

Every MOS in `data/mos_designs.json` (161 Marine Corps enlisted codes, current and legacy) gets the same six
products in the same colors; only the number, slogan and job title change:

| Product | Colors |
|---|---|
| Tee (Gildan 5000) | Black, Military Green, Navy, Sand |
| Hoodie (Gildan 18500) | Black, Military Green, Navy, Sand |
| Sweatpants (Gildan 18200) | Black, Navy, Sand, Sport Grey |
| Dad cap (embroidered) | Black, Navy, Green Camo, Khaki, Stone |
| Unisex tank (Gildan 5200) | Black, Navy, Forest Green, Sport Grey |
| Women's racerback (Next Level 1533) | Solid Black, Solid Midnight Navy, Solid Military Green, Heather Grey |

`make_mos.py` reads the live shop before building and skips any product whose title already exists, so a
run can't create duplicates. MOS marked `original_tee` keep the owner's original tee; only the other five
products are added. `--upgrade CODE ...` moves an older MOS's tee, hoodie and tanks onto these colors.
