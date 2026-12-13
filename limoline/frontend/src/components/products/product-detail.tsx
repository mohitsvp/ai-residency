import Link from "next/link";
import { notFound } from "next/navigation";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/data";
import { fetchProduct } from "@/lib/products-api";
import { ProductCard } from "./product-card";
import { ProductGallery } from "./product-gallery";
import { PurchasePanel } from "./purchase-panel";
import { Stars } from "./stars";
import type { ProductDetail as Detail } from "@/lib/products";
import { Fragment } from "react";

const BGS = ["bg-lime", "bg-sky", "bg-lilac", "bg-sun", "bg-pink"];

// Fixed locale + UTC so server and client always render the same text
const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

export async function loadProduct(rawId: string): Promise<Detail> {
  if (!/^\d+$/.test(rawId)) notFound();
  const product = await fetchProduct(Number(rawId));
  if (!product) notFound();
  return product;
}

function stockBadge(p: Detail) {
  if (!p.in_stock) return { text: "Sold out", cls: "bg-card" };
  if (p.stock <= 10) return { text: `Only ${p.stock} left!`, cls: "bg-pink" };
  return { text: "In stock", cls: "bg-lime" };
}

function ReviewSummary({ reviews, rating }: { reviews: Detail["reviews"]; rating: number }) {
  const counts = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  return (
    <div className="self-start rounded-3xl border-2 border-ink bg-card p-6 shadow-pop">
      <p className="font-heading text-6xl font-extrabold leading-none">{rating.toFixed(1)}</p>
      <div className="mt-2"><Stars rating={rating} className="size-5" /></div>
      <p className="mt-1 text-sm font-medium text-muted-foreground">{reviews.length} review{reviews.length === 1 ? "" : "s"}</p>
      <dl className="mt-5 space-y-2">
        {counts.map(({ n, c }) => (
          <div key={n} className="flex items-center gap-2 text-xs font-bold">
            <dt className="w-6">{n}★</dt>
            <dd className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-muted">
              <div className="h-full bg-sun" style={{ width: reviews.length ? `${(c / reviews.length) * 100}%` : 0 }} />
            </dd>
            <dd className="w-4 text-right">{c}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export async function ProductDetailView({ id }: { id: string }) {
  const p = await loadProduct(id);
  const bg = BGS[p.id % BGS.length];
  const images = [...new Set(p.images.length ? p.images : [p.thumbnail])];
  const badge = stockBadge(p);
  const saved = p.mrp - p.price;

  const specs: [string, string][] = [
    ["Brand", p.brand],
    ["Category", p.category_label],
    ["For", p.gender[0].toUpperCase() + p.gender.slice(1)],
    ["SKU", p.sku],
    ["Availability", p.availability || badge.text],
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm font-bold">
        <Link href="/" className="hover:underline">Home</Link> /
        <Link href="/products" className="hover:underline">Products</Link> /
        <Link href={`/products?category=${p.category}`} className="hover:underline">{p.category_label}</Link> /
        <span className="text-muted-foreground">{p.title}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="md:sticky md:top-24 md:self-start">
          <ProductGallery images={images} title={p.title} bg={bg} />
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">{p.brand}</p>
            <h1 className="mt-1 font-heading text-4xl font-extrabold uppercase leading-[0.95] tracking-tighter sm:text-5xl">{p.title}</h1>
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm font-bold hover:underline">
              <Stars rating={p.rating} /> {p.rating.toFixed(1)} · {p.rating_count} review{p.rating_count === 1 ? "" : "s"}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-heading text-4xl font-extrabold">{inr(p.price)}</span>
            {p.discount_pct > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">{inr(p.mrp)}</span>
                <span className="sticker -rotate-3 bg-pink px-3 py-1 text-sm font-extrabold">-{p.discount_pct}% · save {inr(saved)}</span>
              </>
            )}
          </div>
          <p className="-mt-3 text-xs text-muted-foreground">Inclusive of all taxes</p>

          <span className={`sticker inline-block px-3 py-1 text-xs font-extrabold uppercase ${badge.cls}`}>{badge.text}</span>

          <p className="text-base leading-relaxed">{p.description}</p>

          {p.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {p.tags.map((t) => (
                <li key={t} className="rounded-full border-2 border-ink bg-card px-3 py-1 text-xs font-bold capitalize">#{t}</li>
              ))}
            </ul>
          )}

          <PurchasePanel productId={p.id} stock={p.stock} inStock={p.in_stock} />

          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              { Icon: Truck, title: "Shipping", text: p.shipping_info },
              { Icon: RotateCcw, title: "Returns", text: p.return_policy },
              { Icon: ShieldCheck, title: "Warranty", text: p.warranty_info },
            ]
              .filter((x) => x.text)
              .map(({ Icon, title, text }) => (
                <li key={title} className="rounded-2xl border-2 border-ink bg-card p-3 shadow-pop">
                  <Icon className="size-5" />
                  <p className="mt-2 text-xs font-extrabold uppercase">{title}</p>
                  <p className="text-sm">{text}</p>
                </li>
              ))}
          </ul>

          <div>
            <h2 className="mb-3 font-heading text-xl font-extrabold uppercase">Product details</h2>
            <dl className="grid grid-cols-[auto_1fr] overflow-hidden rounded-2xl border-2 border-ink bg-card text-sm">
              {specs.map(([k, v], idx) => (
                <Fragment key={k}>
                  <dt className={`bg-muted px-4 py-2.5 font-extrabold ${idx ? "border-t-2 border-ink" : ""}`}>{k}</dt>
                  <dd className={`px-4 py-2.5 font-medium ${idx ? "border-t-2 border-ink" : ""}`}>{v}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section id="reviews" className="mt-20 scroll-mt-24" aria-labelledby="reviews-h">
        <h2 id="reviews-h" className="mb-6 font-heading text-4xl font-extrabold uppercase">What people say</h2>
        {p.reviews.length === 0 ? (
          <p className="rounded-2xl border-2 border-ink bg-card p-6 font-medium">No reviews yet. Be the first!</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-[18rem_1fr]">
            <ReviewSummary reviews={p.reviews} rating={p.rating} />
            <ul className="space-y-4">
              {p.reviews.map((r, i) => (
                <li key={i} className="rounded-2xl border-2 border-ink bg-card p-5 shadow-pop">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span aria-hidden className={`${BGS[(p.id + i) % BGS.length]} grid size-10 place-items-center rounded-full border-2 border-ink font-heading font-extrabold`}>
                        {r.name[0]}
                      </span>
                      <span className="font-bold">{r.name}</span>
                    </div>
                    <time dateTime={r.date ?? undefined} className="text-xs font-medium text-muted-foreground">{fmtDate(r.date)}</time>
                  </div>
                  <div className="mt-3"><Stars rating={r.rating} /></div>
                  <p className="mt-2">{r.comment}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {p.related.length > 0 && (
        <section className="mt-20" aria-labelledby="related-h">
          <h2 id="related-h" className="mb-6 flex items-center gap-3 font-heading text-4xl font-extrabold uppercase">
            You might also like <span className="inline-block animate-wiggle">👀</span>
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {p.related.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
          <div className="mt-8 text-center">
            <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/products" />}>Browse all products →</Button>
          </div>
        </section>
      )}
    </>
  );
}
