import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/site/auth-shell";
import { GuestOnly } from "@/components/auth/guest-only";
import { SignupForm } from "@/components/site/signup-form";

export const metadata: Metadata = { title: "Sign up | Loomline" };

export default function SignupPage() {
  return (
    <AuthShell
      title="Join the loom"
      subtitle="Get early drop access and 10% off your first order."
      emoji="👕"
      accent="bg-lime"
      switchText="Already have an account?"
      switchLabel="Log in"
      switchHref="/login"
    >
      <Suspense fallback={<div className="h-80 animate-pulse rounded-3xl border-2 border-ink bg-muted" />}>
        <GuestOnly>
          <SignupForm />
        </GuestOnly>
      </Suspense>
    </AuthShell>
  );
}
