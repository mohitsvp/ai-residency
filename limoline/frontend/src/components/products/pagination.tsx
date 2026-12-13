"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { hrefFor, type ProductQuery } from "@/lib/products";
import { useListingNav } from "./listing-shell";

/** 1 … 4 5 6 … 12 */
function pageItems(current: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, current - 1, current, current + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

const base = "grid h-10 min-w-10 place-items-center rounded-full border-2 border-ink px-3 text-sm font-extrabold transition-all";

export function Pagination({ query, pages }: { query: ProductQuery; pages: number }) {
  const navigate = useListingNav();
  if (pages <= 1) return null;

  const go = (page: number) => (e: React.MouseEvent) => {
    // keep real <a href>s (middle-click, copy link) but handle plain clicks in-app
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(hrefFor({ ...query, page }), { scroll: true });
  };

  const prev = query.page - 1;
  const next = query.page + 1;

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {query.page > 1 ? (
        <a href={hrefFor({ ...query, page: prev })} onClick={go(prev)} aria-label="Previous page" className={`${base} bg-card shadow-pop hover:-translate-y-0.5 hover:bg-sun`}>
          <ChevronLeft className="size-4" />
        </a>
      ) : (
        <span aria-hidden className={`${base} opacity-40`}><ChevronLeft className="size-4" /></span>
      )}

      {pageItems(query.page, pages).map((it, i) =>
        it === "gap" ? (
          <span key={`g${i}`} aria-hidden className="px-1 font-extrabold">…</span>
        ) : it === query.page ? (
          <span key={it} aria-current="page" className={`${base} bg-ink text-cream`}>{it}</span>
        ) : (
          <a key={it} href={hrefFor({ ...query, page: it })} onClick={go(it)} aria-label={`Page ${it}`} className={`${base} bg-card shadow-pop hover:-translate-y-0.5 hover:bg-sun`}>
            {it}
          </a>
        ),
      )}

      {query.page < pages ? (
        <a href={hrefFor({ ...query, page: next })} onClick={go(next)} aria-label="Next page" className={`${base} bg-card shadow-pop hover:-translate-y-0.5 hover:bg-sun`}>
          <ChevronRight className="size-4" />
        </a>
      ) : (
        <span aria-hidden className={`${base} opacity-40`}><ChevronRight className="size-4" /></span>
      )}
    </nav>
  );
}
