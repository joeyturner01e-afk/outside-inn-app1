"""Minimal Printify REST client (https://developers.printify.com/).

The API token is read from PRINTIFY_TOKEN. In Claude cloud sessions the network
proxy injects the saved token, so any placeholder value works there.
"""
from __future__ import annotations

import base64
import json
import os
import time
import urllib.error
import urllib.request

API = "https://api.printify.com/v1"


class PrintifyError(RuntimeError):
    pass


class Printify:
    def __init__(self, token: str | None = None, shop_id: int | None = None):
        self.token = token or os.environ.get("PRINTIFY_TOKEN", "proxy-injected")
        self.shop_id = shop_id or (int(os.environ["PRINTIFY_SHOP_ID"]) if os.environ.get("PRINTIFY_SHOP_ID") else None)

    def _req(self, method: str, path: str, body: dict | None = None, retries: int = 4):
        data = json.dumps(body).encode() if body is not None else None
        for attempt in range(retries):
            req = urllib.request.Request(
                API + path, data=data, method=method,
                headers={"Authorization": f"Bearer {self.token}", "Content-Type": "application/json",
                         "User-Agent": "ffsc-shop/1.0"})
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    raw = r.read()
                    return json.loads(raw) if raw else {}
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors="replace")
                if e.code in (429, 500, 502, 503, 504) and attempt < retries - 1:
                    time.sleep(2 ** attempt * 2)
                    continue
                raise PrintifyError(f"{method} {path} -> {e.code}: {msg[:800]}") from None
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                if attempt < retries - 1:
                    time.sleep(2 ** attempt * 2)
                    continue
                raise

    # -- shops / catalog
    def shops(self):
        return self._req("GET", "/shops.json")

    def shop(self) -> int:
        if not self.shop_id:
            shops = self.shops()
            if len(shops) != 1:
                raise PrintifyError(f"Set PRINTIFY_SHOP_ID; found shops: {shops}")
            self.shop_id = shops[0]["id"]
        return self.shop_id

    def variants(self, blueprint_id: int, provider_id: int):
        return self._req("GET", f"/catalog/blueprints/{blueprint_id}/print_providers/{provider_id}/variants.json?show-out-of-stock=0")["variants"]

    # -- uploads / products
    def upload_png(self, path: str, name: str) -> dict:
        with open(path, "rb") as f:
            contents = base64.b64encode(f.read()).decode()
        return self._req("POST", "/uploads/images.json", {"file_name": name, "contents": contents})

    def create_product(self, body: dict) -> dict:
        return self._req("POST", f"/shops/{self.shop()}/products.json", body)

    def update_product(self, product_id: str, body: dict) -> dict:
        return self._req("PUT", f"/shops/{self.shop()}/products/{product_id}.json", body)

    def get_product(self, product_id: str) -> dict:
        return self._req("GET", f"/shops/{self.shop()}/products/{product_id}.json")

    def list_products(self, page: int = 1, limit: int = 50) -> dict:
        return self._req("GET", f"/shops/{self.shop()}/products.json?page={page}&limit={limit}")

    def delete_product(self, product_id: str) -> dict:
        return self._req("DELETE", f"/shops/{self.shop()}/products/{product_id}.json")

    def publish(self, product_id: str) -> dict:
        """Push a draft to the connected Shopify store. Only call after the owner approves."""
        return self._req("POST", f"/shops/{self.shop()}/products/{product_id}/publish.json", {
            "title": True, "description": True, "images": True, "variants": True, "tags": True,
            "keyFeatures": True, "shipping_template": True})
