# FFT design studio

Generates military-themed apparel designs and adds them to the FFT Printify shop
(linked to Shopify) as **unpublished drafts** for the owner to approve.

| File | What it does |
|------|--------------|
| `data/brand.json` | Palette, ink/thread colors, product line (Printify blueprint, provider, colors, price, min profit) |
| `data/slogans.json` | Slogan bank. Add new ones here; each is used once |
| `data/catalog.json` | Every design already made, with its Printify product ids |
| `designs.py` | Renders print-ready PNGs (stencil, patch, dog tag, field order layouts; hats; leg prints) |
| `make_batch.py` | Picks unused slogans, renders art, creates Printify drafts, fixes prices to keep min profit |
| `review.py` | Builds `review/` (page of Printify mockups) to publish for approval |
| `printify.py` | Small Printify API client; `publish()` only after the owner approves |

```bash
python make_batch.py --count 2             # render only
PRINTIFY_SHOP_ID=29316753 python make_batch.py --count 2 --upload
PRINTIFY_SHOP_ID=29316753 python review.py
```

## Product line

| Product | Printify blueprint | Provider | Price |
|---------|-------------------|----------|-------|
| Tee | Bella+Canvas 3001 (12) | Monster Digital (29) | $27.99 |
| Hoodie | Gildan 18500 (77) | Monster Digital (29) | $49.99 |
| Sweatpants (leg print) | Gildan 18200 (1398) | SwiftPOD (39) | $44.99+ |
| Dad cap (embroidered) | Yupoong 6245CM (1447) | Fulfill Engine (217) | $30.99 |

## Rules

- No official branch names, seals, insignia, rank or unit emblems, or trademarked
  service slogans (e.g. "Semper Fi", "Army Strong", "Aim High"). The services license
  these and enforce them. Every description carries a non-affiliation line.
- Embroidery snaps to Printify's nearest thread: use `thread_tan`, `thread_white` or
  `black` on hats; plain tan comes out yellow.
- Nothing is published to Shopify without the owner's explicit approval.

Fonts (`fonts/`) are SIL Open Font License from Google Fonts via Fontsource:
Black Ops One, Saira Stencil One, Stardos Stencil, Allerta Stencil, Oswald, Bebas Neue.
