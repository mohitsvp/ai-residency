"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { shortOrderId, statusStyle, type OrderSummary } from "@/lib/cart";
import { inr } from "@/lib/data";

// Fixed locale + UTC so server and client always render the same text
const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type State = { status: "idle" | "loading" | "error" } | { status: "ready"; orders: OrderSummary[] };

export function OrdersMenu({ fullWidth = false }: { fullWidth?: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>({ status: "idle" });

  // Always refetch on open so a just-placed order shows up
  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    setState((s) => (s.status === "ready" ? s : { status: "loading" }));
    api<OrderSummary[]>("/orders")
      .then((orders) => setState({ status: "ready", orders }))
      .catch(() => setState({ status: "error" }));
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger render={<Button variant="outline" className={fullWidth ? "w-full" : undefined} />}>
        <Package /> Orders <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={10} className="z-[60]">
          <Popover.Popup className="w-[min(92vw,24rem)] origin-top rounded-3xl border-2 border-ink bg-card shadow-pop-lg outline-none transition-[opacity,transform] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-center justify-between border-b-2 border-ink bg-sun px-4 py-3">
              <Popover.Title className="font-heading text-lg font-extrabold uppercase">Your orders</Popover.Title>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {state.status === "loading" && (
                <div className="space-y-3 p-4" aria-busy aria-label="Loading orders">
                  {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" />)}
                </div>
              )}

              {state.status === "error" && <p role="alert" className="p-6 text-center text-sm font-bold">⚠ Couldn&apos;t load your orders. Try again in a sec.</p>}

              {state.status === "ready" && state.orders.length === 0 && (
                <div className="p-8 text-center">
                  <p className="text-4xl">📦</p>
                  <p className="mt-2 font-heading text-lg font-extrabold uppercase">No orders yet</p>
                  <p className="text-sm font-medium text-muted-foreground">Your orders will show up here.</p>
                  <Popover.Close nativeButton={false} render={<Link href="/products" className={`${buttonVariants({ size: "sm" })} mt-4`} />}>Start shopping</Popover.Close>
                </div>
              )}

              {state.status === "ready" && state.orders.length > 0 && (
                <ul className="divide-y-2 divide-ink/15">
                  {state.orders.map((o) => {
                    const st = statusStyle(o.status);
                    const extra = o.line_count - o.item_titles.length;
                    return (
                      <li key={o.id}>
                        <Popover.Close nativeButton={false} render={<Link href={`/orders/${o.id}`} className="block px-4 py-3 transition-colors hover:bg-muted focus-visible:bg-muted" />}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-heading text-base font-extrabold">{shortOrderId(o.id)}</p>
                              <p className="line-clamp-1 text-sm font-medium">{o.item_titles.join(", ")}{extra > 0 && ` +${extra} more`}</p>
                              <p className="text-xs text-muted-foreground">{fmt(o.created_at)} · {o.item_count} item{o.item_count === 1 ? "" : "s"}</p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-heading text-base font-extrabold">{inr(o.total)}</p>
                              <span className={`${st.cls} mt-1 inline-block rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-extrabold uppercase`}>{st.label}</span>
                            </div>
                          </div>
                        </Popover.Close>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
