export type CatalogProduct = {
  id: number;
  title: string;
  description: string;
  brand: string;
  category: string;
  category_label: string;
  gender: string;
  price: number;
  mrp: number;
  discount_pct: number;
  rating: number;
  rating_count: number;
  in_stock: boolean;
  thumbnail: string;
  images: string[];
};

export type Review = { name: string; rating: number; comment: string; date: string | null };

export type ProductDetail = CatalogProduct & {
  stock: number;
  sku: string;
  availability: string;
  shipping_info: string;
  warranty_info: string;
  return_policy: string;
  tags: string[];
  reviews: Review[];
  related: CatalogProduct[];
};

export type ProductPage = { items: CatalogProduct[]; total: number; page: number; page_size: number; pages: number };

export type Facets = {
  categories: { slug: string; label: string; count: number }[];
  genders: { value: string; count: number }[];
  price_min: number;
  price_max: number;
};

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low → high" },
  { value: "price_desc", label: "Price: high → low" },
  { value: "rating", label: "Top rated" },
  { value: "discount", label: "Biggest discount" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const PAGE_SIZE = 12;

export type ProductQuery = {
  q?: string;
  category: string[];
  gender: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock: boolean;
  onSale: boolean;
  sort: SortKey;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]).filter(Boolean);
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | string[] | undefined) => {
  const n = Number(first(v));
  return first(v) !== undefined && first(v) !== "" && Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** URL search params -> a sanitized query. Anything unexpected falls back to defaults. */
export function parseQuery(sp: RawParams): ProductQuery {
  const sort = first(sp.sort);
  const page = Math.floor(num(sp.page) ?? 1);
  return {
    q: first(sp.q)?.trim().slice(0, 100) || undefined,
    category: list(sp.category),
    gender: list(sp.gender),
    minPrice: num(sp.min_price),
    maxPrice: num(sp.max_price),
    minRating: num(sp.min_rating),
    inStock: first(sp.in_stock) === "1",
    onSale: first(sp.on_sale) === "1",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortKey) : "featured",
    page: page >= 1 ? page : 1,
  };
}

/** Query -> URL params, omitting defaults so URLs stay clean and shareable. */
export function toSearchParams(q: ProductQuery): URLSearchParams {
  const p = new URLSearchParams();
  if (q.q) p.set("q", q.q);
  q.category.forEach((c) => p.append("category", c));
  q.gender.forEach((g) => p.append("gender", g));
  if (q.minPrice !== undefined) p.set("min_price", String(q.minPrice));
  if (q.maxPrice !== undefined) p.set("max_price", String(q.maxPrice));
  if (q.minRating !== undefined) p.set("min_rating", String(q.minRating));
  if (q.inStock) p.set("in_stock", "1");
  if (q.onSale) p.set("on_sale", "1");
  if (q.sort !== "featured") p.set("sort", q.sort);
  if (q.page > 1) p.set("page", String(q.page));
  return p;
}

export function hrefFor(q: ProductQuery): string {
  const qs = toSearchParams(q).toString();
  return qs ? `/products?${qs}` : "/products";
}

export function activeFilterCount(q: ProductQuery): number {
  return (
    q.category.length +
    q.gender.length +
    (q.minPrice !== undefined || q.maxPrice !== undefined ? 1 : 0) +
    (q.minRating !== undefined ? 1 : 0) +
    (q.inStock ? 1 : 0) +
    (q.onSale ? 1 : 0)
  );
}

export function clearFilters(q: ProductQuery): ProductQuery {
  return { ...q, category: [], gender: [], minPrice: undefined, maxPrice: undefined, minRating: undefined, inStock: false, onSale: false, page: 1 };
}
