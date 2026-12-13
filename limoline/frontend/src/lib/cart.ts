export type CartItem = {
  product_id: number;
  title: string;
  brand: string;
  thumbnail: string;
  price: number;
  mrp: number;
  qty: number;
  line_total: number;
  stock: number;
  in_stock: boolean;
  issue: string | null;
};

export type Cart = {
  items: CartItem[];
  item_count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: { code: string; description: string; discount: number; free_shipping: boolean } | null;
  coupon_notice: string | null;
  free_shipping_threshold: number;
  has_issues: boolean;
};

export type CouponInfo = { code: string; description: string };

export type Address = {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  status: string;
  payment_method: string;
  items: { product_id: number; title: string; brand: string; thumbnail: string; price: number; qty: number; line_total: number }[];
  address: Address;
  coupon_code: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  created_at: string;
};

export const MAX_QTY = 10;
export const maxQtyFor = (item: Pick<CartItem, "stock">) => Math.max(0, Math.min(item.stock, MAX_QTY));

export type OrderSummary = {
  id: string;
  status: string;
  total: number;
  item_count: number;
  line_count: number;
  item_titles: string[];
  created_at: string;
};

export const shortOrderId = (id: string) => `#${id.slice(-8).toUpperCase()}`;

/** Status -> label + sticker color. Unknown statuses still render sensibly. */
export function statusStyle(status: string): { label: string; cls: string } {
  const map: Record<string, { label: string; cls: string }> = {
    placed: { label: "Placed", cls: "bg-sun" },
    confirmed: { label: "Confirmed", cls: "bg-sky" },
    shipped: { label: "Shipped", cls: "bg-lilac" },
    delivered: { label: "Delivered", cls: "bg-lime" },
    cancelled: { label: "Cancelled", cls: "bg-pink" },
  };
  return map[status] ?? { label: status.charAt(0).toUpperCase() + status.slice(1), cls: "bg-card" };
}

export const ORDER_PLACED_KEY = "loomline:order-placed";
