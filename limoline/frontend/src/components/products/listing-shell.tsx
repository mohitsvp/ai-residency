"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useTransition } from "react";

type Nav = (href: string, opts?: { scroll?: boolean }) => void;
const NavContext = createContext<Nav | null>(null);

/**
 * Wraps the listing so filter/sort/page changes share one pending state.
 * While the server renders the next result set, the old one stays visible, dimmed.
 */
export function ListingShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const navigate = useCallback<Nav>(
    (href, opts) => start(() => router.push(href, { scroll: opts?.scroll ?? false })),
    [router],
  );
  const value = useMemo(() => navigate, [navigate]);

  return (
    <NavContext.Provider value={value}>
      <div data-pending={pending} aria-busy={pending} className="group/listing">
        {children}
      </div>
    </NavContext.Provider>
  );
}

export function useListingNav(): Nav {
  const nav = useContext(NavContext);
  if (!nav) throw new Error("useListingNav must be used inside <ListingShell>");
  return nav;
}
