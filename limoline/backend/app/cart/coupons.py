"""Coupon rules live in code for now. Move to a `coupons` collection when you need an admin UI."""

from dataclasses import dataclass
from typing import Literal

FREE_SHIPPING_THRESHOLD = 1999
SHIPPING_FEE = 99


@dataclass(frozen=True)
class Coupon:
    code: str
    kind: Literal["percent", "flat", "shipping"]
    value: int  # percent or rupees (unused for "shipping")
    min_subtotal: int
    max_discount: int | None
    description: str


COUPONS: dict[str, Coupon] = {
    c.code: c
    for c in [
        Coupon("LOOM10", "percent", 10, 999, 500, "10% off (up to ₹500) on orders over ₹999"),
        Coupon("WELCOME200", "flat", 200, 1499, None, "₹200 off orders over ₹1,499"),
        Coupon("GENZ20", "percent", 20, 2999, 1000, "20% off (up to ₹1,000) on orders over ₹2,999"),
        Coupon("FREESHIP", "shipping", 0, 0, None, "Free shipping on any order"),
    ]
}


@dataclass(frozen=True)
class Evaluation:
    coupon: Coupon | None
    discount: int = 0
    free_shipping: bool = False
    error: str | None = None


def evaluate(code: str | None, subtotal: int) -> Evaluation:
    if not code:
        return Evaluation(None)
    coupon = COUPONS.get(code.strip().upper())
    if not coupon:
        return Evaluation(None, error=f"“{code.strip()}” isn't a valid coupon")
    if subtotal < coupon.min_subtotal:
        return Evaluation(None, error=f"{coupon.code} needs a minimum order of ₹{coupon.min_subtotal:,}")
    if coupon.kind == "shipping":
        return Evaluation(coupon, free_shipping=True)
    raw = subtotal * coupon.value // 100 if coupon.kind == "percent" else coupon.value
    if coupon.max_discount is not None:
        raw = min(raw, coupon.max_discount)
    return Evaluation(coupon, discount=min(raw, subtotal))


def shipping_for(subtotal_after_discount: int, free_shipping: bool, empty: bool) -> int:
    if empty or free_shipping or subtotal_after_discount >= FREE_SHIPPING_THRESHOLD:
        return 0
    return SHIPPING_FEE
