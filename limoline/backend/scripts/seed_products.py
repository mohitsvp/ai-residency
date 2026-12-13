"""Seed the products collection with mock catalog data from DummyJSON (real product photos, no API key).

Usage (from backend/):  .venv/bin/python -m scripts.seed_products
Idempotent: re-running upserts by id.
"""

import json
import urllib.request

from pymongo import ASCENDING, MongoClient, UpdateOne

from app.config import settings

# DummyJSON category -> (label, gender)
CATEGORIES = {
    "mens-shirts": ("Shirts", "men"),
    "tops": ("Tops", "women"),
    "womens-dresses": ("Dresses", "women"),
    "mens-shoes": ("Men's Shoes", "men"),
    "womens-shoes": ("Women's Shoes", "women"),
    "womens-bags": ("Bags", "women"),
    "womens-jewellery": ("Jewellery", "women"),
    "sunglasses": ("Sunglasses", "unisex"),
}
USD_TO_INR = 83  # mock conversion so prices match the storefront's ₹


def fetch(category: str) -> list[dict]:
    url = f"https://dummyjson.com/products/category/{category}?limit=100"
    req = urllib.request.Request(url, headers={"User-Agent": "loomline-seed/1.0"})  # default urllib UA gets a 403
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)["products"]


def transform(p: dict) -> dict:
    label, gender = CATEGORIES[p["category"]]
    mrp = round(p["price"] * USD_TO_INR)
    discount = round(p.get("discountPercentage", 0))
    return {
        "title": p["title"],
        "description": p.get("description", ""),
        "brand": p.get("brand") or "Loomline",
        "category": p["category"],
        "category_label": label,
        "gender": gender,
        "mrp": mrp,
        "discount_pct": discount,
        "price": round(mrp * (1 - discount / 100)),
        "rating": round(p.get("rating", 0), 1),
        "rating_count": len(p.get("reviews", [])),
        "stock": p.get("stock", 0),
        "in_stock": p.get("stock", 0) > 0,
        "tags": p.get("tags", []),
        "thumbnail": p["thumbnail"],
        "images": p.get("images", []),
        "created_at": p.get("meta", {}).get("createdAt"),
        "sku": p.get("sku", ""),
        "availability": p.get("availabilityStatus", ""),
        "shipping_info": p.get("shippingInformation", ""),
        "warranty_info": p.get("warrantyInformation", ""),
        "return_policy": p.get("returnPolicy", ""),
        # reviewer emails are dropped on purpose; we only keep what the page displays
        "reviews": sorted(
            (
                {
                    "name": r.get("reviewerName", "Anonymous"),
                    "rating": r.get("rating", 0),
                    "comment": r.get("comment", ""),
                    "date": r.get("date"),
                }
                for r in p.get("reviews", [])
            ),
            key=lambda r: r["date"] or "",
            reverse=True,
        ),
    }


def main() -> None:
    ops, ids = [], []
    for cat in CATEGORIES:
        for p in fetch(cat):
            ids.append(p["id"])
            ops.append(UpdateOne({"_id": p["id"]}, {"$set": transform(p)}, upsert=True))

    client = MongoClient(settings.mongodb_url)
    col = client[settings.mongodb_db].products
    result = col.bulk_write(ops)
    pruned = col.delete_many({"_id": {"$nin": ids}}).deleted_count  # drop products no longer in the seed list
    for field in ("category", "gender", "price", "rating"):
        col.create_index([(field, ASCENDING)])
    print(f"Seeded {len(ops)} products ({result.upserted_count} new, {result.modified_count} updated, {pruned} removed).")
    client.close()


if __name__ == "__main__":
    main()
