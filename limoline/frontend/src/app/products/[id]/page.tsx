import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { ProductDetailView } from "@/components/products/product-detail";
import { fetchProduct } from "@/lib/products-api";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = /^\d+$/.test(id) ? await fetchProduct(Number(id)).catch(() => null) : null;
  return p ? { title: `${p.title} | Loomline`, description: p.description } : { title: "Product | Loomline" };
}

function DetailSkeleton() {
  return (
    <div className="grid animate-pulse gap-10 md:grid-cols-2" aria-busy aria-label="Loading product">
      <div className="aspect-square rounded-3xl border-2 border-ink bg-muted" />
      <div className="space-y-4">
        <div className="h-6 w-1/3 rounded-full bg-muted" />
        <div className="h-16 rounded-2xl bg-muted" />
        <div className="h-10 w-1/2 rounded-full bg-muted" />
        <div className="h-32 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<DetailSkeleton />}>
          <Detail params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Detail({ params }: Props) {
  const { id } = await params;
  return <ProductDetailView id={id} />;
}
