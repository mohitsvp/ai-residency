"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ApiError } from "@/lib/api";
import { safeNext } from "@/lib/auth-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateSignup } from "@/lib/validation";
import { Field } from "./field";
import { PasswordInput } from "./password-input";

export function SignupForm() {
  const [errors, setErrors] = useState<ReturnType<typeof validateSignup>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values = {
      name: String(f.get("name") ?? ""),
      email: String(f.get("email") ?? "").trim(),
      password: String(f.get("password") ?? ""),
      confirm: String(f.get("confirm") ?? ""),
      terms: f.get("terms") === "on",
    };
    const errs = validateSignup(values);
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setPending(true);
    try {
      await signup(values.name.trim(), values.email, values.password);
      router.replace(next); // replace, so Back never returns to the signup page
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setErrors((prev) => ({ ...prev, email: err.message }));
      } else if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      } else {
        setFormError(err instanceof ApiError ? err.message : "Something went wrong");
      }
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field id="name" label="Name" error={errors.name}>
        <Input id="name" name="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} />
      </Field>
      <Field id="email" label="Email" error={errors.email}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@loud.com" aria-invalid={!!errors.email} />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="8+ chars, letters & numbers" aria-invalid={!!errors.password} />
      </Field>
      <Field id="confirm" label="Confirm password" error={errors.confirm}>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" placeholder="Again, for luck" aria-invalid={!!errors.confirm} />
      </Field>
      <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm font-medium">
          <input type="checkbox" name="terms" className="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[6px] border-2 border-ink bg-card checked:bg-lime checked:after:block checked:after:text-center checked:after:text-xs checked:after:font-extrabold checked:after:leading-4 checked:after:content-['✓']" />
          <span>I agree to the Terms &amp; Privacy Policy.</span>
        </label>
        {errors.terms && <p role="alert" className="text-sm font-bold text-destructive">⚠ {errors.terms}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Creating account…" : "Create account →"}</Button>
      {formError && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-3 text-sm font-bold">⚠ {formError}</p>}
    </form>
  );
}
