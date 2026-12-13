"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ApiError } from "@/lib/api";
import { safeNext } from "@/lib/auth-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateLogin } from "@/lib/validation";
import { Field } from "./field";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const [errors, setErrors] = useState<ReturnType<typeof validateLogin>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values = { email: String(f.get("email") ?? "").trim(), password: String(f.get("password") ?? "") };
    const errs = validateLogin(values);
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setPending(true);
    try {
      await login(values.email, values.password);
      router.replace(next); // replace, so Back never returns to the login page
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="email" label="Email" error={errors.email}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@loud.com" aria-invalid={!!errors.email} />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput id="password" name="password" autoComplete="current-password" placeholder="••••••••" aria-invalid={!!errors.password} />
      </Field>
      <div className="text-right text-sm font-bold">
        <Link href="/forgot-password" className="underline underline-offset-4 hover:text-pink">Forgot password?</Link>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Logging in…" : "Log in →"}</Button>
      {formError && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-3 text-sm font-bold">⚠ {formError}</p>}
    </form>
  );
}
