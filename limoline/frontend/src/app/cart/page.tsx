import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export const metadata: Metadata = { title: "Your bag | Loomline" };

export default function CartPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 font-heading text-5xl font-extrabold uppercase tracking-tighter sm:text-6xl">Your bag</h1>
        <CartView />
      </main>
      <Footer />
    </>
  );
}
