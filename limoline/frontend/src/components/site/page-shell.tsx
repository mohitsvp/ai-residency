import { Footer } from "./footer";
import { Navbar } from "./navbar";

export function PageShell({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[60vh] w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-heading text-5xl font-extrabold uppercase tracking-tighter">{title}</h1>
        <div className="mt-6 rounded-3xl border-2 border-ink bg-card p-6 shadow-pop">{children ?? "Coming soon."}</div>
      </main>
      <Footer />
    </>
  );
}
