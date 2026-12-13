from pydantic import BaseModel


class ProductOut(BaseModel):
    id: int
    title: str
    description: str
    brand: str
    category: str
    category_label: str
    gender: str
    price: int
    mrp: int
    discount_pct: int
    rating: float
    rating_count: int
    in_stock: bool
    thumbnail: str
    images: list[str]


class Review(BaseModel):
    name: str
    rating: int
    comment: str
    date: str | None = None


class ProductDetail(ProductOut):
    stock: int
    sku: str
    availability: str
    shipping_info: str
    warranty_info: str
    return_policy: str
    tags: list[str]
    reviews: list[Review]
    related: list[ProductOut]


class ProductPage(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
    pages: int


class CategoryFacet(BaseModel):
    slug: str
    label: str
    count: int


class GenderFacet(BaseModel):
    value: str
    count: int


class Facets(BaseModel):
    categories: list[CategoryFacet]
    genders: list[GenderFacet]
    price_min: int
    price_max: int
