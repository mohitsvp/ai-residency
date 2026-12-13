"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activeFilterCount, clearFilters, hrefFor, type Facets, type ProductQuery } from "@/lib/products";
import { inr } from "@/lib/data";
import { useListingNav } from "./listing-shell";

const GENDER_LABEL: Record<string, string> = { men: "Men", women: "Women", unisex: "Unisex" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b-2 border-dashed border-ink/30 pb-5">
      <legend className="mb-3 font-heading text-lg font-extrabold uppercase">{title}</legend>
      <div className="space-y-2.5">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label, count }: { checked: boolean; onChange: () => void; label: string; count?: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 cursor-pointer appearance-none rounded-[6px] border-2 border-ink bg-card transition-colors checked:bg-lime checked:after:block checked:after:text-center checked:after:text-xs checked:after:font-extrabold checked:after:leading-4 checked:after:content-['✓']"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-muted-foreground">{count}</span>}
    </label>
  );
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function PriceFilter({ query, facets, apply }: { query: ProductQuery; facets: Facets; apply: (min?: number, max?: number) => void }) {
  const [min, setMin] = useState(query.minPrice?.toString() ?? "");
  const [max, setMax] = useState(query.maxPrice?.toString() ?? "");
  const toNum = (s: string) => (s.trim() === "" ? undefined : Math.max(0, Math.floor(Number(s))));
  const lo = toNum(min);
  const hi = toNum(max);
  const invalid = (lo !== undefined && Number.isNaN(lo)) || (hi !== undefined && Number.isNaN(hi)) || (lo !== undefined && hi !== undefined && lo > hi);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!invalid) apply(lo, hi);
      }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2">
        <Input inputMode="numeric" aria-label="Minimum price" placeholder={String(facets.price_min)} value={min} onChange={(e) => setMin(e.target.value)} className="h-10 rounded-xl px-3 text-sm shadow-none" />
        <span className="font-bold">–</span>
        <Input inputMode="numeric" aria-label="Maximum price" placeholder={String(facets.price_max)} value={max} onChange={(e) => setMax(e.target.value)} className="h-10 rounded-xl px-3 text-sm shadow-none" />
      </div>
      {invalid && <p role="alert" className="text-xs font-bold text-destructive">Min must be less than max</p>}
      <Button type="submit" size="sm" variant="secondary" disabled={invalid} className="w-full">Apply price</Button>
      <p className="text-xs text-muted-foreground">Range: {inr(facets.price_min)} – {inr(facets.price_max)}</p>
    </form>
  );
}

export function FilterPanel({ query, facets }: { query: ProductQuery; facets: Facets }) {
  const navigate = useListingNav();
  const count = activeFilterCount(query);
  const set = (patch: Partial<ProductQuery>) => navigate(hrefFor({ ...query, ...patch, page: 1 }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl font-extrabold uppercase">Filters</h2>
        {count > 0 && (
          <button type="button" onClick={() => navigate(hrefFor(clearFilters(query)))} className="text-sm font-extrabold underline decoration-pink decoration-4 underline-offset-4 hover:bg-pink">
            Clear all ({count})
          </button>
        )}
      </div>

      <Section title="Category">
        {facets.categories.map((c) => (
          <Check key={c.slug} label={c.label} count={c.count} checked={query.category.includes(c.slug)} onChange={() => set({ category: toggle(query.category, c.slug) })} />
        ))}
      </Section>

      <Section title="For">
        {facets.genders.map((g) => (
          <Check key={g.value} label={GENDER_LABEL[g.value] ?? g.value} count={g.count} checked={query.gender.includes(g.value)} onChange={() => set({ gender: toggle(query.gender, g.value) })} />
        ))}
      </Section>

      <Section title="Price (₹)">
        {/* key resets the inputs when filters are cleared or changed from the URL */}
        <PriceFilter key={`${query.minPrice}-${query.maxPrice}`} query={query} facets={facets} apply={(minPrice, maxPrice) => set({ minPrice, maxPrice })} />
      </Section>

      <Section title="Rating">
        <div className="flex flex-wrap gap-2">
          {[undefined, 3, 4].map((r) => {
            const active = query.minRating === r;
            return (
              <button
                key={r ?? "any"}
                type="button"
                aria-pressed={active}
                onClick={() => set({ minRating: r })}
                className={`flex items-center gap-1 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase ${active ? "bg-ink text-cream" : "bg-card hover:bg-sun"}`}
              >
                {r ? (
                  <>
                    {r}
                    <Star className="size-3 fill-current" /> &amp; up
                  </>
                ) : (
                  "Any"
                )}
              </button>
            );
          })}
        </div>
      </Section>

      <div className="space-y-2.5">
        <Check label="In stock only" checked={query.inStock} onChange={() => set({ inStock: !query.inStock })} />
        <Check label="On sale" checked={query.onSale} onChange={() => set({ onSale: !query.onSale })} />
      </div>
    </div>
  );
}
