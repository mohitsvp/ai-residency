"use client";

import { SORT_OPTIONS, hrefFor, type ProductQuery } from "@/lib/products";
import { useListingNav } from "./listing-shell";

export function SortBar({ query }: { query: ProductQuery }) {
  const navigate = useListingNav();
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <span className="hidden shrink-0 text-xs font-extrabold uppercase tracking-wide sm:inline">Sort by</span>
      <div role="group" aria-label="Sort products" className="flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
        {SORT_OPTIONS.map((o) => {
          const active = query.sort === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => navigate(hrefFor({ ...query, sort: o.value, page: 1 }))}
              className={`shrink-0 rounded-full border-2 border-ink px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-all hover:-translate-y-0.5 ${
                active ? "bg-ink text-cream shadow-none" : "bg-card shadow-pop hover:bg-sun"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
