"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/auth-next";
import { useEffect } from "react";
import { useAuth } from "./auth-provider";

/** Renders children only for logged-out visitors. Logged-in users are sent home (history entry replaced). */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  useEffect(() => {
    if (status === "authed") router.replace(next);
  }, [status, router, next]);

  if (status !== "guest") {
    return <div className="h-80 animate-pulse rounded-3xl border-2 border-ink bg-muted" aria-busy aria-label="Loading" />;
  }
  return <>{children}</>;
}
