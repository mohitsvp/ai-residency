import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export const metadata: Metadata = { title: "Checkout | Loomline" };

export default function CheckoutPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 font-heading text-5xl font-extrabold uppercase tracking-tighter sm:text-6xl">Checkout</h1>
        <CheckoutView />
      </main>
      <Footer />
    </>
  );
}
