import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/site/auth-shell";
import { GuestOnly } from "@/components/auth/guest-only";
import { LoginForm } from "@/components/site/login-form";

export const metadata: Metadata = { title: "Log in | Loomline" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to track orders, save your wishlist and check out faster."
      emoji="🧥"
      accent="bg-pink"
      switchText="New here?"
      switchLabel="Create an account"
      switchHref="/signup"
    >
      <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl border-2 border-ink bg-muted" />}>
        <GuestOnly>
          <LoginForm />
        </GuestOnly>
      </Suspense>
    </AuthShell>
  );
}
