from ..db import db
from .coupons import FREE_SHIPPING_THRESHOLD, evaluate, shipping_for
from .schemas import MAX_QTY_PER_ITEM, AppliedCoupon, CartItemOut, CartOut


async def get_cart_doc(user_id: str) -> dict:
    return await db.carts.find_one({"_id": user_id}) or {"_id": user_id, "items": [], "coupon": None}


async def build_cart(user_id: str) -> CartOut:
    """Builds the cart view. Prices always come from the catalog, never from what's stored in the cart."""
    doc = await get_cart_doc(user_id)
    ids = [i["product_id"] for i in doc["items"]]
    products = {p["_id"]: p async for p in db.products.find({"_id": {"$in": ids}})}

    items: list[CartItemOut] = []
    for line in doc["items"]:
        p = products.get(line["product_id"])
        if not p:  # product was removed from the catalog
            continue
        qty = line["qty"]
        issue = None
        if not p["in_stock"] or p["stock"] <= 0:
            issue = "Sold out. Remove it to continue"
        elif qty > p["stock"]:
            issue = f"Only {p['stock']} left. Lower the quantity"
        items.append(
            CartItemOut(
                product_id=p["_id"],
                title=p["title"],
                brand=p["brand"],
                thumbnail=p["thumbnail"],
                price=p["price"],
                mrp=p["mrp"],
                qty=qty,
                line_total=p["price"] * qty,
                stock=p["stock"],
                in_stock=p["in_stock"],
                issue=issue,
            )
        )

    subtotal = sum(i.line_total for i in items)
    ev = evaluate(doc.get("coupon"), subtotal)
    discount = ev.discount
    shipping = shipping_for(subtotal - discount, ev.free_shipping, empty=not items)
    return CartOut(
        items=items,
        item_count=sum(i.qty for i in items),
        subtotal=subtotal,
        discount=discount,
        shipping=shipping,
        total=subtotal - discount + shipping,
        coupon=AppliedCoupon(code=ev.coupon.code, description=ev.coupon.description, discount=discount, free_shipping=ev.free_shipping)
        if ev.coupon
        else None,
        coupon_notice=ev.error if doc.get("coupon") else None,
        free_shipping_threshold=FREE_SHIPPING_THRESHOLD,
        has_issues=any(i.issue for i in items),
    )


def max_qty_for(product: dict) -> int:
    return max(0, min(product["stock"], MAX_QTY_PER_ITEM))
