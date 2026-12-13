import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { ListingSkeleton, ProductListing } from "@/components/products/product-listing";

export const metadata: Metadata = { title: "Shop all | Loomline" };

export default function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <span className="sticker inline-block -rotate-2 bg-sun px-4 py-1 text-sm font-extrabold">the whole shop 🛍️</span>
          <h1 className="mt-3 font-heading text-5xl font-extrabold uppercase tracking-tighter sm:text-6xl">All products</h1>
        </div>
        <Suspense fallback={<ListingSkeleton />}>
          <ProductListing searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
