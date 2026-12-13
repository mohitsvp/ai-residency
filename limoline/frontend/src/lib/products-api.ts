import type { Facets, ProductDetail, ProductPage, ProductQuery } from "./products";
import { PAGE_SIZE } from "./products";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json();
}

/** Server-side only: the catalog is public, so this calls FastAPI directly (no auth cookie needed). */
export function fetchProducts(q: ProductQuery): Promise<ProductPage> {
  const p = new URLSearchParams();
  if (q.q) p.set("q", q.q);
  q.category.forEach((c) => p.append("category", c));
  q.gender.forEach((g) => p.append("gender", g));
  if (q.minPrice !== undefined) p.set("min_price", String(q.minPrice));
  if (q.maxPrice !== undefined) p.set("max_price", String(q.maxPrice));
  if (q.minRating !== undefined) p.set("min_rating", String(q.minRating));
  if (q.inStock) p.set("in_stock", "true");
  if (q.onSale) p.set("on_sale", "true");
  p.set("sort", q.sort);
  p.set("page", String(q.page));
  p.set("page_size", String(PAGE_SIZE));
  return get(`/products?${p}`);
}

export function fetchFacets(): Promise<Facets> {
  return get("/products/facets");
}

/** Returns null when the product doesn't exist; throws on any other failure. */
export async function fetchProduct(id: number): Promise<ProductDetail | null> {
  const res = await fetch(`${API_URL}/products/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for /products/${id}`);
  return res.json();
}
