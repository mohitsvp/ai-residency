"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-provider";

/** Renders children for logged-in users; guests get a login prompt that returns them here afterwards. */
export function RequireAuth({ title, children }: { title: string; children: React.ReactNode }) {
  const { status } = useAuth();
  const pathname = usePathname();

  if (status === "loading") {
    return <div className="h-72 animate-pulse rounded-3xl border-2 border-ink bg-muted" aria-busy aria-label="Loading" />;
  }
  if (status === "guest") {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop-lg">
        <p className="text-6xl">🔐</p>
        <h2 className="mt-3 font-heading text-3xl font-extrabold uppercase">{title}</h2>
        <p className="mt-2 font-medium">Log in or create an account to continue. Your spot will be saved.</p>
        <Button className="mt-6" size="lg" nativeButton={false} render={<Link href={`/login?next=${encodeURIComponent(pathname)}`} />}>
          Log in / Sign up
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}
