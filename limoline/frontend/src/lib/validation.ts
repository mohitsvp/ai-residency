export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Errors<T extends string> = Partial<Record<T, string>>;

export function validateLogin(v: { email: string; password: string }): Errors<"email" | "password"> {
  const e: Errors<"email" | "password"> = {};
  if (!EMAIL_RE.test(v.email)) e.email = "Enter a valid email";
  if (!v.password) e.password = "Password is required";
  return e;
}

export function validateSignup(v: { name: string; email: string; password: string; confirm: string; terms: boolean }): Errors<
  "name" | "email" | "password" | "confirm" | "terms"
> {
  const e: Errors<"name" | "email" | "password" | "confirm" | "terms"> = {};
  if (v.name.trim().length < 2) e.name = "Tell us your name";
  if (!EMAIL_RE.test(v.email)) e.email = "Enter a valid email";
  if (v.password.length < 8) e.password = "At least 8 characters";
  else if (!/\d/.test(v.password) || !/[a-zA-Z]/.test(v.password)) e.password = "Mix letters and numbers";
  if (v.confirm !== v.password) e.confirm = "Passwords don't match";
  if (!v.terms) e.terms = "You need to accept the terms";
  return e;
}

export type AddressField = "full_name" | "phone" | "line1" | "line2" | "city" | "state" | "pincode";

export function validateAddress(v: Record<AddressField, string>): Errors<AddressField> {
  const e: Errors<AddressField> = {};
  const t = (s: string) => s.trim();
  if (t(v.full_name).length < 2) e.full_name = "Tell us who it's for";
  if (!/^[6-9]\d{9}$/.test(t(v.phone).replace(/[\s-]/g, "").replace(/^\+91/, ""))) e.phone = "Enter a valid 10-digit mobile number";
  if (t(v.line1).length < 5) e.line1 = "Enter your house / street address";
  if (t(v.city).length < 2) e.city = "Enter your city";
  if (!t(v.state)) e.state = "Pick your state";
  if (!/^[1-9]\d{5}$/.test(t(v.pincode))) e.pincode = "Enter a valid 6-digit pincode";
  return e;
}
