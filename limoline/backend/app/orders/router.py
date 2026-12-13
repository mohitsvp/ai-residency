from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from ..account.router import AddressIn
from ..auth.deps import get_current_user
from ..auth.schemas import UserOut
from ..db import db
from ..cart.service import build_cart

router = APIRouter(prefix="/orders", tags=["orders"])


class OrderItem(BaseModel):
    product_id: int
    title: str
    brand: str
    thumbnail: str
    price: int
    qty: int
    line_total: int


class OrderOut(BaseModel):
    id: str
    status: str
    payment_method: str
    items: list[OrderItem]
    address: AddressIn
    coupon_code: str | None
    subtotal: int
    discount: int
    shipping: int
    total: int
    created_at: datetime


class OrderSummary(BaseModel):
    id: str
    status: str
    total: int
    item_count: int  # total units
    line_count: int  # distinct products
    item_titles: list[str]
    created_at: datetime


def _out(d: dict) -> OrderOut:
    return OrderOut(**{**d, "id": str(d["_id"])})


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def place_order(user: UserOut = Depends(get_current_user)):
    cart = await build_cart(user.id)  # re-priced from the catalog right now
    if not cart.items:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Your cart is empty")
    if cart.has_issues:
        raise HTTPException(status.HTTP_409_CONFLICT, "Some items in your cart are unavailable. Fix them in the cart first")

    user_doc = await db.users.find_one({"_id": ObjectId(user.id)}, {"address": 1})
    address = (user_doc or {}).get("address")
    if not address:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Add a delivery address first")

    doc = {
        "user_id": user.id,
        "status": "placed",
        "payment_method": "cod",
        "items": [i.model_dump(include=set(OrderItem.model_fields)) for i in cart.items],
        "address": address,
        "coupon_code": cart.coupon.code if cart.coupon else None,
        "subtotal": cart.subtotal,
        "discount": cart.discount,
        "shipping": cart.shipping,
        "total": cart.total,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db.orders.insert_one(doc)
    await db.carts.delete_one({"_id": user.id})
    doc["_id"] = result.inserted_id
    return _out(doc)


@router.get("", response_model=list[OrderSummary])
async def list_orders(user: UserOut = Depends(get_current_user)):
    """The current user's orders, newest first (own orders only)."""
    cursor = db.orders.find({"user_id": user.id}).sort([("created_at", -1), ("_id", -1)]).limit(20)
    return [
        OrderSummary(
            id=str(d["_id"]),
            status=d["status"],
            total=d["total"],
            item_count=sum(i["qty"] for i in d["items"]),
            line_count=len(d["items"]),
            item_titles=[i["title"] for i in d["items"][:2]],
            created_at=d["created_at"],
        )
        async for d in cursor
    ]


@router.get("/{order_id}", response_model=OrderOut)
async def get_order(order_id: str, user: UserOut = Depends(get_current_user)):
    try:
        oid = ObjectId(order_id)
    except InvalidId:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    doc = await db.orders.find_one({"_id": oid, "user_id": user.id})  # owner only
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return _out(doc)
