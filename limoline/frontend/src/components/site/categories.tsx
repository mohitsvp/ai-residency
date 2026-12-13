import Link from "next/link";
import { CATEGORIES } from "@/lib/data";

export function Categories() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 className="mb-8 flex items-center gap-3 font-heading text-4xl font-extrabold uppercase">
        Pick your lane <span className="inline-block animate-wiggle">⚡</span>
      </h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className={`${c.bg} ${c.rot} group flex flex-col justify-between rounded-3xl border-2 border-ink p-5 shadow-pop transition-all hover:-translate-y-2 hover:rotate-0 hover:shadow-pop-lg md:min-h-52`}
          >
            <span className="text-6xl transition-transform group-hover:scale-110 md:text-7xl">{c.emoji}</span>
            <div className="mt-6">
              <h3 className="font-heading text-xl font-extrabold uppercase md:text-2xl">{c.name}</h3>
              <p className="text-sm font-bold">{c.count} pieces →</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
