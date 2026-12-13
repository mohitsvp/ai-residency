import Link from "next/link";
import { Suspense } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function ApiStatus() {
  let ok = false;
  let label = "API offline";
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store" });
    const data = await res.json();
    ok = data.status === "ok";
    label = ok ? "API is vibing" : "API is mid";
  } catch {}
  return (
    <span className="sticker flex items-center gap-2 bg-card px-4 py-1.5 text-xs font-bold text-ink">
      <span className={`size-3 rounded-full border-2 border-ink ${ok ? "bg-lime" : "bg-pink"}`} />
      {label}
    </span>
  );
}

const COLS = [
  { title: "Shop", links: [["All products", "/products"], ["Shirts", "/products?category=mens-shirts"], ["Dresses", "/products?category=womens-dresses"], ["On sale", "/products?on_sale=1"]] },
  { title: "Help", links: [["Contact", "/contact"], ["Shipping", "/about"], ["Returns", "/about"], ["Size guide", "/about"]] },
  { title: "Loomline", links: [["About us", "/about"], ["Log in / Sign up", "/login"], ["Cart", "/cart"]] },
];

export function Footer() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <p className="font-heading text-4xl font-extrabold tracking-tighter">loom<span className="text-pink">line*</span></p>
          <p className="mt-3 max-w-xs text-sm text-cream/70">Loud fits, tiny batches. Made for people who got bored of beige.</p>
          <form className="mt-5 flex max-w-xs gap-2">
            <input type="email" placeholder="your@email.com" aria-label="Email" className="h-10 min-w-0 flex-1 rounded-full border-2 border-cream bg-transparent px-4 text-sm outline-none placeholder:text-cream/40 focus:border-lime" />
            <button className="rounded-full border-2 border-cream bg-lime px-4 text-sm font-extrabold uppercase text-ink">Join</button>
          </form>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h4 className="mb-3 font-heading text-lg font-extrabold uppercase text-lime">{c.title}</h4>
            <ul className="space-y-2 text-sm">
              {c.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="hover:text-pink hover:underline">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-cream/20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-cream/60 sm:px-6">
          <span>© 2026 Loomline. Stay loud.</span>
          <Suspense fallback={<span>checking API…</span>}>
            <ApiStatus />
          </Suspense>
        </div>
      </div>
    </footer>
  );
}
