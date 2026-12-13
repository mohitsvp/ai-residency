export type Category = { slug: string; name: string; emoji: string; bg: string; rot: string; count: number };
export type Product = { id: number; name: string; price: number; emoji: string; bg: string; tag?: string };

export const CATEGORIES: Category[] = [
  { slug: "tees", name: "Boxy Tees", emoji: "👕", bg: "bg-lime", rot: "-rotate-2", count: 42 },
  { slug: "denim", name: "Baggy Denim", emoji: "👖", bg: "bg-sky", rot: "rotate-1", count: 28 },
  { slug: "cargos", name: "Cargo Chaos", emoji: "🎒", bg: "bg-lilac", rot: "-rotate-1", count: 19 },
  { slug: "hoodies", name: "Hoodie Szn", emoji: "🧥", bg: "bg-sun", rot: "rotate-2", count: 33 },
  { slug: "accessories", name: "Add-Ons", emoji: "🧢", bg: "bg-pink", rot: "-rotate-2", count: 51 },
  { slug: "sale", name: "Last Call", emoji: "🔥", bg: "bg-card", rot: "rotate-1", count: 24 },
];

export const PRODUCTS: Product[] = [
  { id: 1, name: "Melt Logo Boxy Tee", price: 799, emoji: "👕", bg: "bg-lime", tag: "new" },
  { id: 2, name: "Wide-Leg Indigo Jeans", price: 2199, emoji: "👖", bg: "bg-sky", tag: "hot" },
  { id: 3, name: "Parachute Cargos", price: 1799, emoji: "🎒", bg: "bg-lilac" },
  { id: 4, name: "Heavyweight Hoodie", price: 1999, emoji: "🧥", bg: "bg-sun", tag: "bestie" },
  { id: 5, name: "Y2K Baby Tee", price: 599, emoji: "👚", bg: "bg-pink", tag: "new" },
  { id: 6, name: "Dad Cap, Loud Edition", price: 499, emoji: "🧢", bg: "bg-lime" },
  { id: 7, name: "Tie-Dye Sweatshorts", price: 999, emoji: "🩳", bg: "bg-lilac", tag: "hot" },
  { id: 8, name: "Puffer Vest", price: 2499, emoji: "🦺", bg: "bg-sky" },
  { id: 9, name: "Graphic Long Sleeve", price: 1099, emoji: "🧶", bg: "bg-sun" },
  { id: 10, name: "Tote of Chaos", price: 399, emoji: "👜", bg: "bg-pink", tag: "new" },
  { id: 11, name: "Track Pants", price: 1299, emoji: "🏃", bg: "bg-lime" },
  { id: 12, name: "Stripe Knit Polo", price: 1399, emoji: "🧵", bg: "bg-sky" },
];

export const HERO_SLIDES = [
  { kicker: "new drop ✨", title: "Wear the noise.", sub: "Loud fits for people who got bored of beige.", cta: "Shop the drop", bg: "bg-pink", emoji: "👕" },
  { kicker: "baggy szn 👖", title: "Go wide. Go bold.", sub: "Oversized denim & cargos, flat 30% off this week.", cta: "Shop bottoms", bg: "bg-sky", emoji: "👖" },
  { kicker: "cozy mode 🧥", title: "Hoodie? Say less.", sub: "Heavyweight fleece in 8 brain-melting colors.", cta: "Shop hoodies", bg: "bg-lime", emoji: "🧥" },
];

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
