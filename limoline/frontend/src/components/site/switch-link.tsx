"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

/** Login <-> signup link that carries the ?next= destination along. */
export function SwitchLink({ href, children }: { href: string; children: React.ReactNode }) {
  const next = useSearchParams().get("next");
  return (
    <Link
      href={next ? `${href}?next=${encodeURIComponent(next)}` : href}
      className="font-extrabold underline decoration-pink decoration-4 underline-offset-4 hover:bg-pink"
    >
      {children}
    </Link>
  );
}
