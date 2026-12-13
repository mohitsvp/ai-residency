import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { Button } from "@/components/ui/button";

// not-found replaces the whole page segment, so it brings its own navbar + footer
export default function ProductNotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop-lg">
          <p className="text-6xl">🫥</p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold uppercase">That fit doesn&apos;t exist</h1>
          <p className="mt-2 font-medium">The product you&apos;re after is gone or never was.</p>
          <Button className="mt-6" size="lg" nativeButton={false} render={<Link href="/products" />}>Back to the shop</Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
