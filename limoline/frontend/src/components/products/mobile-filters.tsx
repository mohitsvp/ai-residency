"use client";

import { Dialog } from "@base-ui/react/dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { activeFilterCount, type Facets, type ProductQuery } from "@/lib/products";
import { FilterPanel } from "./filter-panel";

/** Filters as a slide-over drawer on screens below `lg`. */
export function MobileFilters({ query, facets, total }: { query: ProductQuery; facets: Facets; total: number }) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(query);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Button variant="outline" className="lg:hidden" onClick={() => setOpen(true)}>
        <SlidersHorizontal /> Filters{count > 0 && ` (${count})`}
      </Button>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/60 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-[88vw] max-w-sm flex-col border-r-2 border-ink bg-background transition-transform data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full">
          <Dialog.Title className="sr-only">Filters</Dialog.Title>
          <div className="flex-1 overflow-y-auto p-5">
            <FilterPanel query={query} facets={facets} />
          </div>
          <div className="flex items-center gap-3 border-t-2 border-ink bg-sun p-4">
            <Button className="flex-1" onClick={() => setOpen(false)}>Show {total} results</Button>
            <Dialog.Close render={<Button variant="outline" size="icon" aria-label="Close filters" />}>
              <X />
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
