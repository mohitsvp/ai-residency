import math
import re
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Query

from ..db import db
from .schemas import Facets, ProductDetail, ProductPage

router = APIRouter(prefix="/products", tags=["products"])

SortKey = Literal["featured", "newest", "price_asc", "price_desc", "rating", "discount"]

# Every sort ends with _id so pages are stable (no duplicates/gaps across pages).
SORTS: dict[str, list[tuple[str, int]]] = {
    "featured": [("rating", -1), ("rating_count", -1), ("_id", 1)],
    "newest": [("created_at", -1), ("_id", 1)],
    "price_asc": [("price", 1), ("_id", 1)],
    "price_desc": [("price", -1), ("_id", 1)],
    "rating": [("rating", -1), ("_id", 1)],
    "discount": [("discount_pct", -1), ("_id", 1)],
}


def _doc_to_out(d: dict) -> dict:
    return {**d, "id": d["_id"]}


@router.get("", response_model=ProductPage)
async def list_products(
    q: Annotated[str | None, Query(max_length=100)] = None,
    category: Annotated[list[str] | None, Query()] = None,
    gender: Annotated[list[str] | None, Query()] = None,
    min_price: Annotated[int | None, Query(ge=0)] = None,
    max_price: Annotated[int | None, Query(ge=0)] = None,
    min_rating: Annotated[float | None, Query(ge=0, le=5)] = None,
    in_stock: bool = False,
    on_sale: bool = False,
    sort: SortKey = "featured",
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=48)] = 12,
):
    filt: dict = {}
    if q and q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}
        filt["$or"] = [{"title": rx}, {"brand": rx}, {"category_label": rx}, {"tags": rx}]
    if category:
        filt["category"] = {"$in": category}
    if gender:
        filt["gender"] = {"$in": gender}
    price: dict = {}
    if min_price is not None:
        price["$gte"] = min_price
    if max_price is not None:
        price["$lte"] = max_price
    if price:
        filt["price"] = price
    if min_rating is not None:
        filt["rating"] = {"$gte": min_rating}
    if in_stock:
        filt["in_stock"] = True
    if on_sale:
        filt["discount_pct"] = {"$gt": 0}

    total = await db.products.count_documents(filt)
    cursor = (
        db.products.find(filt)
        .sort(SORTS[sort])
        .skip((page - 1) * page_size)
        .limit(page_size)
    )
    items = [_doc_to_out(d) async for d in cursor]
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": math.ceil(total / page_size),
    }


@router.get("/facets", response_model=Facets)
async def facets():
    cats = await db.products.aggregate(
        [
            {"$group": {"_id": "$category", "label": {"$first": "$category_label"}, "count": {"$sum": 1}}},
            {"$sort": {"label": 1}},
        ]
    ).to_list(100)
    genders = await db.products.aggregate(
        [{"$group": {"_id": "$gender", "count": {"$sum": 1}}}, {"$sort": {"_id": 1}}]
    ).to_list(10)
    bounds = await db.products.aggregate(
        [{"$group": {"_id": None, "min": {"$min": "$price"}, "max": {"$max": "$price"}}}]
    ).to_list(1)
    b = bounds[0] if bounds else {"min": 0, "max": 0}
    return {
        "categories": [{"slug": c["_id"], "label": c["label"], "count": c["count"]} for c in cats],
        "genders": [{"value": g["_id"], "count": g["count"]} for g in genders],
        "price_min": b["min"],
        "price_max": b["max"],
    }


@router.get("/{product_id}", response_model=ProductDetail)
async def get_product(product_id: int):
    doc = await db.products.find_one({"_id": product_id})
    if not doc:
        raise HTTPException(404, "Product not found")

    # Related: same category first, then top-rated others, up to 4
    related = [
        _doc_to_out(d)
        async for d in db.products.find({"category": doc["category"], "_id": {"$ne": product_id}})
        .sort(SORTS["featured"])
        .limit(4)
    ]
    if len(related) < 4:
        have = [product_id, *(r["id"] for r in related)]
        related += [
            _doc_to_out(d)
            async for d in db.products.find({"_id": {"$nin": have}})
            .sort(SORTS["featured"])
            .limit(4 - len(related))
        ]
    return {**_doc_to_out(doc), "related": related}
