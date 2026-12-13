from pydantic import BaseModel, Field, field_validator

MAX_QTY_PER_ITEM = 10


class AddItemIn(BaseModel):
    product_id: int
    qty: int = Field(default=1, ge=1, le=MAX_QTY_PER_ITEM)


class SetQtyIn(BaseModel):
    qty: int = Field(ge=1, le=MAX_QTY_PER_ITEM)


class CouponIn(BaseModel):
    code: str = Field(max_length=30)

    @field_validator("code")
    @classmethod
    def _norm(cls, v: str) -> str:
        v = v.strip().upper()
        if not v:
            raise ValueError("Enter a coupon code")
        return v


class CartItemOut(BaseModel):
    product_id: int
    title: str
    brand: str
    thumbnail: str
    price: int
    mrp: int
    qty: int
    line_total: int
    stock: int
    in_stock: bool
    issue: str | None = None


class AppliedCoupon(BaseModel):
    code: str
    description: str
    discount: int
    free_shipping: bool


class CartOut(BaseModel):
    items: list[CartItemOut]
    item_count: int
    subtotal: int
    discount: int
    shipping: int
    total: int
    coupon: AppliedCoupon | None
    coupon_notice: str | None
    free_shipping_threshold: int
    has_issues: bool


class CouponInfo(BaseModel):
    code: str
    description: str
