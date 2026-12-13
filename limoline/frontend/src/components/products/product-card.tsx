import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { AddToBagButton } from "@/components/cart/add-to-bag-button";
import { inr } from "@/lib/data";
import type { CatalogProduct } from "@/lib/products";

const BGS = ["bg-lime", "bg-sky", "bg-lilac", "bg-sun", "bg-pink"];

export function ProductCard({ product: p, priority = false }: { product: CatalogProduct; priority?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-pop transition-all hover:-translate-y-1 hover:shadow-pop-lg">
      <Link href={`/products/${p.id}`} aria-label={p.title} className={`${BGS[p.id % BGS.length]} relative block aspect-square overflow-hidden border-b-2 border-ink`}>
        <Image
          src={p.thumbnail}
          alt={p.title}
          fill
          priority={priority}
          sizes="(min-width:1024px) 22vw, (min-width:640px) 33vw, 50vw"
          className={`object-contain p-3 transition-transform duration-300 group-hover:scale-110 ${p.in_stock ? "" : "opacity-50 grayscale"}`}
        />
        {p.discount_pct > 0 && p.in_stock && (
          <span className="sticker absolute left-2 top-2 -rotate-6 bg-pink px-2.5 py-0.5 text-xs font-extrabold">-{p.discount_pct}%</span>
        )}
        {!p.in_stock && (
          <span className="sticker absolute left-2 top-2 -rotate-6 bg-card px-2.5 py-0.5 text-xs font-extrabold uppercase">sold out</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">{p.brand}</p>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-tight">
          <Link href={`/products/${p.id}`} className="hover:underline hover:decoration-pink hover:decoration-2">{p.title}</Link>
        </h3>
        <div className="flex items-center gap-1 text-xs font-bold">
          <Star className="size-3.5 fill-sun stroke-ink" />
          {p.rating.toFixed(1)}
          <span className="font-medium text-muted-foreground">({p.rating_count})</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-heading text-lg font-extrabold">{inr(p.price)}</span>
          {p.discount_pct > 0 && <span className="text-xs text-muted-foreground line-through">{inr(p.mrp)}</span>}
        </div>
        <AddToBagButton productId={p.id} disabled={!p.in_stock} className="mt-auto w-full" />
      </div>
    </article>
  );
}
