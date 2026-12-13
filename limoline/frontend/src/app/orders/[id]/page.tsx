import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderView } from "@/components/checkout/order-view";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";

export const metadata: Metadata = { title: "Order confirmed | Loomline" };

async function Order({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderView id={id} />;
}

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <Suspense fallback={<div className="h-72 animate-pulse rounded-3xl border-2 border-ink bg-muted" />}>
          <Order params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
