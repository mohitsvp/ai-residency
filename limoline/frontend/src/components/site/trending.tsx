"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRODUCTS, inr } from "@/lib/data";

const STEP = 4;

export function Trending() {
  const [shown, setShown] = useState(STEP);
  const items = PRODUCTS.slice(0, shown);

  return (
    <section className="border-y-2 border-ink bg-sun py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mb-8 font-heading text-4xl font-extrabold uppercase">
          Trending rn <span className="text-pink">↗</span>
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {items.map((p) => (
            <article key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-pop transition-all hover:-translate-y-1 hover:shadow-pop-lg">
              <div className={`${p.bg} relative grid aspect-square place-items-center border-b-2 border-ink text-7xl transition-transform`}>
                <span className="transition-transform group-hover:scale-110 group-hover:-rotate-6">{p.emoji}</span>
                {p.tag && (
                  <span className="sticker absolute left-2 top-2 -rotate-6 bg-card px-2.5 py-0.5 text-xs font-extrabold uppercase">{p.tag}</span>
                )}
                <button aria-label="Wishlist" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full border-2 border-ink bg-card hover:bg-pink">
                  <Heart className="size-4" />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className="text-sm font-bold leading-tight">{p.name}</h3>
                <p className="font-heading text-lg font-extrabold">{inr(p.price)}</p>
                <Button size="sm" className="mt-auto w-full">Add to bag</Button>
              </div>
            </article>
          ))}
        </div>
        {shown < PRODUCTS.length && (
          <div className="mt-10 text-center">
            <Button size="lg" variant="outline" onClick={() => setShown((s) => s + STEP)}>
              View more ↓
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
