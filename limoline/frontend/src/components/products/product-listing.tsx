import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { fetchFacets, fetchProducts } from "@/lib/products-api";
import { clearFilters, hrefFor, parseQuery, type Facets, type ProductPage } from "@/lib/products";
import { ClearSearchChip } from "./clear-search-chip";
import { FilterPanel } from "./filter-panel";
import { ListingShell } from "./listing-shell";
import { MobileFilters } from "./mobile-filters";
import { Pagination } from "./pagination";
import { ProductCard } from "./product-card";
import { SortBar } from "./sort-bar";
import Link from "next/link";

type SP = Record<string, string | string[] | undefined>;

export async function ProductListing({ searchParams }: { searchParams: Promise<SP> }) {
  const query = parseQuery(await searchParams);

  let data: ProductPage;
  let facets: Facets;
  try {
    [data, facets] = await Promise.all([fetchProducts(query), fetchFacets()]);
  } catch {
    return (
      <div role="alert" className="rounded-3xl border-2 border-ink bg-pink p-8 text-center shadow-pop">
        <p className="font-heading text-3xl font-extrabold uppercase">Couldn&apos;t load products</p>
        <p className="mt-2 font-medium">The shop API isn&apos;t responding. Give it a sec and try again.</p>
        <Button className="mt-5" variant="outline" nativeButton={false} render={<Link href={hrefFor(query)} />}>Retry</Button>
      </div>
    );
  }

  // e.g. a stale bookmark to page 9 after filters narrowed the results
  if (data.pages > 0 && query.page > data.pages) redirect(hrefFor({ ...query, page: data.pages }));

  const from = data.total === 0 ? 0 : (data.page - 1) * data.page_size + 1;
  const to = Math.min(data.page * data.page_size, data.total);

  return (
    <ListingShell>
      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border-2 border-ink bg-card p-5 shadow-pop">
            <FilterPanel query={query} facets={facets} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <SortBar query={query} />
            <MobileFilters query={query} facets={facets} total={data.total} />
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-3">
            <p role="status" className="text-sm font-bold">
              {data.total === 0 ? "No results" : `Showing ${from}–${to} of ${data.total} products`}
            </p>
            <ClearSearchChip query={query} />
          </div>

          {data.items.length === 0 ? (
            <div className="rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop">
              <p className="text-6xl">🫥</p>
              <h2 className="mt-3 font-heading text-3xl font-extrabold uppercase">No fits found</h2>
              <p className="mt-2 font-medium">Nothing matches those filters. Loosen them up a bit?</p>
              <Button className="mt-5" variant="outline" nativeButton={false} render={<Link href={hrefFor(clearFilters({ ...query, q: undefined }))} />}>
                Reset everything
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 transition-opacity group-data-[pending=true]/listing:opacity-50 sm:grid-cols-3 sm:gap-6">
              {data.items.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} />
              ))}
            </div>
          )}

          <Pagination query={query} pages={data.pages} />
        </section>
      </div>
    </ListingShell>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]" aria-busy aria-label="Loading products">
      <div className="hidden h-[32rem] animate-pulse rounded-3xl border-2 border-ink bg-muted lg:block" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl border-2 border-ink bg-muted" />
        ))}
      </div>
    </div>
  );
}
