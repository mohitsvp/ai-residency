"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { AddToBagButton } from "@/components/cart/add-to-bag-button";

const MAX_QTY = 10;

export function PurchasePanel({ productId, stock, inStock }: { productId: number; stock: number; inStock: boolean }) {
  const max = Math.max(1, Math.min(stock, MAX_QTY));
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border-2 border-ink bg-card shadow-pop" role="group" aria-label="Quantity">
          <button type="button" aria-label="Decrease quantity" disabled={!inStock || qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid size-11 place-items-center rounded-l-full hover:bg-sun disabled:opacity-40">
            <Minus className="size-4" />
          </button>
          <span className="w-10 text-center font-heading text-lg font-extrabold" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" disabled={!inStock || qty >= max} onClick={() => setQty((q) => q + 1)} className="grid size-11 place-items-center rounded-r-full hover:bg-sun disabled:opacity-40">
            <Plus className="size-4" />
          </button>
        </div>
        <AddToBagButton
          productId={productId}
          qty={qty}
          size="lg"
          disabled={!inStock}
          className="flex-1 sm:flex-none sm:px-12"
          onAdded={() => setNote("")}
          onError={setNote}
        />
      </div>
      {note && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-2 text-sm font-bold">⚠ {note}</p>}
      <p className="text-sm font-bold">
        <Link href="/cart" className="underline decoration-pink decoration-4 underline-offset-4 hover:bg-pink">View your cart →</Link>
      </p>
    </div>
  );
}
