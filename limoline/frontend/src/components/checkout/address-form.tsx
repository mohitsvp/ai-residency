"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/field";
import { ApiError, api } from "@/lib/api";
import type { Address } from "@/lib/cart";
import { INDIAN_STATES } from "@/lib/india-states";
import { validateAddress, type AddressField } from "@/lib/validation";

type Props = { initial?: Address | null; defaultName?: string; onSaved: (a: Address) => void; onCancel?: () => void };

export function AddressForm({ initial, defaultName = "", onSaved, onCancel }: Props) {
  const [errors, setErrors] = useState<Partial<Record<AddressField, string>>>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: AddressField) => String(f.get(k) ?? "");
    const values = Object.fromEntries((["full_name", "phone", "line1", "line2", "city", "state", "pincode"] as AddressField[]).map((k) => [k, get(k)])) as Record<AddressField, string>;

    const errs = validateAddress(values);
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;

    setPending(true);
    try {
      onSaved(await api<Address>("/account/address", { method: "PUT", json: values }));
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors as typeof errors);
      else setFormError(err instanceof ApiError ? err.message : "Something went wrong");
      setPending(false);
    }
  }

  const input = (name: AddressField, props: React.ComponentProps<typeof Input> = {}) => (
    <Input id={name} name={name} defaultValue={initial?.[name] ?? (name === "full_name" ? defaultName : "")} aria-invalid={!!errors[name]} {...props} />
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="full_name" label="Full name" error={errors.full_name}>{input("full_name", { autoComplete: "name" })}</Field>
        <Field id="phone" label="Mobile number" error={errors.phone}>{input("phone", { autoComplete: "tel", inputMode: "tel", placeholder: "98765 43210" })}</Field>
      </div>
      <Field id="line1" label="Address" error={errors.line1}>{input("line1", { autoComplete: "address-line1", placeholder: "House no., building, street" })}</Field>
      <Field id="line2" label="Landmark / area (optional)" error={errors.line2}>{input("line2", { autoComplete: "address-line2" })}</Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="city" label="City" error={errors.city}>{input("city", { autoComplete: "address-level2" })}</Field>
        <Field id="state" label="State" error={errors.state}>
          <select
            id="state"
            name="state"
            defaultValue={initial?.state ?? ""}
            aria-invalid={!!errors.state}
            autoComplete="address-level1"
            className="h-12 w-full rounded-2xl border-2 border-ink bg-card px-3 text-base font-medium shadow-pop outline-none focus-visible:ring-4 focus-visible:ring-sky/60 aria-invalid:border-destructive"
          >
            <option value="" disabled>Select…</option>
            {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field id="pincode" label="Pincode" error={errors.pincode}>{input("pincode", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6, placeholder: "560001" })}</Field>
      </div>

      {formError && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-3 text-sm font-bold">⚠ {formError}</p>}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Saving…" : "Save address"}</Button>
        {onCancel && <Button type="button" size="lg" variant="outline" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
