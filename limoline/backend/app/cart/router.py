from fastapi import APIRouter, Depends, HTTPException, status

from ..auth.deps import get_current_user
from ..auth.schemas import UserOut
from ..db import db
from .coupons import COUPONS, evaluate
from .schemas import AddItemIn, CartOut, CouponInfo, CouponIn, SetQtyIn
from .service import build_cart, get_cart_doc, max_qty_for

router = APIRouter(tags=["cart"])


@router.get("/coupons", response_model=list[CouponInfo])
async def list_coupons():
    return [CouponInfo(code=c.code, description=c.description) for c in COUPONS.values()]


@router.get("/cart", response_model=CartOut)
async def get_cart(user: UserOut = Depends(get_current_user)):
    return await build_cart(user.id)


@router.post("/cart/items", response_model=CartOut)
async def add_item(body: AddItemIn, user: UserOut = Depends(get_current_user)):
    product = await db.products.find_one({"_id": body.product_id})
    if not product:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Product not found")
    cap = max_qty_for(product)
    if not product["in_stock"] or cap == 0:
        raise HTTPException(status.HTTP_409_CONFLICT, "This product is sold out")

    doc = await get_cart_doc(user.id)
    existing = next((i for i in doc["items"] if i["product_id"] == body.product_id), None)
    if existing:
        existing["qty"] = min(existing["qty"] + body.qty, cap)
    else:
        doc["items"].append({"product_id": body.product_id, "qty": min(body.qty, cap)})
    await db.carts.replace_one({"_id": user.id}, doc, upsert=True)
    return await build_cart(user.id)


@router.patch("/cart/items/{product_id}", response_model=CartOut)
async def set_qty(product_id: int, body: SetQtyIn, user: UserOut = Depends(get_current_user)):
    doc = await get_cart_doc(user.id)
    line = next((i for i in doc["items"] if i["product_id"] == product_id), None)
    if not line:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Item isn't in your cart")
    product = await db.products.find_one({"_id": product_id})
    cap = max_qty_for(product) if product else 0
    if body.qty > cap:
        raise HTTPException(status.HTTP_409_CONFLICT, f"You can order at most {cap} of this item" if cap else "This product is sold out")
    line["qty"] = body.qty
    await db.carts.replace_one({"_id": user.id}, doc)
    return await build_cart(user.id)


@router.delete("/cart/items/{product_id}", response_model=CartOut)
async def remove_item(product_id: int, user: UserOut = Depends(get_current_user)):
    await db.carts.update_one({"_id": user.id}, {"$pull": {"items": {"product_id": product_id}}})
    return await build_cart(user.id)


@router.post("/cart/coupon", response_model=CartOut)
async def apply_coupon(body: CouponIn, user: UserOut = Depends(get_current_user)):
    cart = await build_cart(user.id)
    if not cart.items:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Your cart is empty")
    ev = evaluate(body.code, cart.subtotal)
    if ev.error:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, ev.error)
    await db.carts.update_one({"_id": user.id}, {"$set": {"coupon": ev.coupon.code}})
    return await build_cart(user.id)


@router.delete("/cart/coupon", response_model=CartOut)
async def remove_coupon(user: UserOut = Depends(get_current_user)):
    await db.carts.update_one({"_id": user.id}, {"$set": {"coupon": None}})
    return await build_cart(user.id)
