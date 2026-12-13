"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { ORDER_PLACED_KEY, shortOrderId } from "@/lib/cart";
import { inr } from "@/lib/data";

type Placed = { id: string; total: number };

/** Shown once on the home page right after an order is placed (the checkout page hands it over via sessionStorage). */
export function OrderPlacedBanner() {
  const [placed, setPlaced] = useState<Placed | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ORDER_PLACED_KEY);
      if (!raw) return;
      sessionStorage.removeItem(ORDER_PLACED_KEY); // one-shot: a refresh won't show it again
      const parsed = JSON.parse(raw) as Placed;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading sessionStorage is only possible after mount
      if (typeof parsed.id === "string" && typeof parsed.total === "number") setPlaced(parsed);
    } catch {
      /* storage unavailable or malformed: just skip the banner */
    }
  }, []);

  if (!placed) return null;
  return (
    <div role="status" className="border-b-2 border-ink bg-lime">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <p className="text-sm font-bold sm:text-base">
          🎉 Order {shortOrderId(placed.id)} placed! {inr(placed.total)}, pay on delivery.{" "}
          <Link href={`/orders/${placed.id}`} className="font-extrabold underline decoration-pink decoration-4 underline-offset-4 hover:bg-pink">View order →</Link>
        </p>
        <button type="button" aria-label="Dismiss" onClick={() => setPlaced(null)} className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-card hover:bg-sun">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
