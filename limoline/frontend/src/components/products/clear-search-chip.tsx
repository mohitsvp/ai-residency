"use client";

import { X } from "lucide-react";
import { hrefFor, type ProductQuery } from "@/lib/products";
import { useListingNav } from "./listing-shell";

export function ClearSearchChip({ query }: { query: ProductQuery }) {
  const navigate = useListingNav();
  if (!query.q) return null;
  return (
    <button
      type="button"
      onClick={() => navigate(hrefFor({ ...query, q: undefined, page: 1 }))}
      className="sticker inline-flex items-center gap-2 bg-lilac px-3 py-1 text-sm font-extrabold"
      aria-label={`Clear search for ${query.q}`}
    >
      “{query.q}” <X className="size-4" />
    </button>
  );
}
