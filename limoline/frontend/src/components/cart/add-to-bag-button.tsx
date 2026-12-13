"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useCart } from "./cart-provider";

type Props = {
  productId: number;
  qty?: number;
  disabled?: boolean;
  size?: "sm" | "lg" | "default";
  className?: string;
  onAdded?: () => void;
  onError?: (message: string) => void;
};

export function AddToBagButton({ productId, qty = 1, disabled, size = "sm", className, onAdded, onError }: Props) {
  const { status } = useAuth();
  const { add } = useCart();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "adding" | "added" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function onClick() {
    if (status !== "authed") {
      // send guests to log in, then bring them back to exactly where they were
      const here = window.location.pathname + window.location.search;
      router.push(`/login?next=${encodeURIComponent(here)}`);
      return;
    }
    setState("adding");
    try {
      await add(productId, qty);
      setState("added");
      onAdded?.();
    } catch (e) {
      setState("error");
      onError?.(e instanceof ApiError ? e.message : "Couldn't add to bag");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const label = { idle: "Add to bag", adding: "Adding…", added: "Added", error: "Try again" }[state];
  return (
    <Button size={size} className={className} disabled={disabled || state === "adding"} onClick={onClick}>
      {state === "added" && <Check />}
      {disabled ? "Sold out" : label}
    </Button>
  );
}
