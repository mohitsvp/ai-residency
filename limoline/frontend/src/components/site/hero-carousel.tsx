"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_SLIDES } from "@/lib/data";

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = HERO_SLIDES.length;
  const go = useCallback((d: number) => setI((c) => (c + d + n) % n), [n]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [paused, go]);

  return (
    <section
      className="mx-auto max-w-6xl px-4 pt-6 sm:px-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="relative overflow-hidden rounded-3xl border-2 border-ink shadow-pop-lg">
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {HERO_SLIDES.map((s, idx) => (
            <div
              key={s.title}
              aria-hidden={idx !== i}
              className={`${s.bg} flex min-h-[26rem] w-full shrink-0 flex-col items-center justify-between gap-6 p-8 text-center sm:p-12 md:min-h-[30rem] md:flex-row md:text-left`}
            >
              <div className="max-w-xl">
                <span className="sticker inline-block -rotate-3 bg-card px-4 py-1 text-sm font-extrabold">{s.kicker}</span>
                <h1 className="mt-5 font-heading text-5xl font-extrabold uppercase leading-[0.95] tracking-tighter sm:text-7xl">
                  {s.title}
                </h1>
                <p className="mt-4 text-lg font-medium">{s.sub}</p>
                <Button size="lg" variant="outline" className="mt-8" tabIndex={idx === i ? 0 : -1}>
                  {s.cta} →
                </Button>
              </div>
              <div className="animate-floaty select-none text-[9rem] leading-none [--r:-8deg] sm:text-[12rem]">{s.emoji}</div>
            </div>
          ))}
        </div>

        <Button size="icon" variant="outline" aria-label="Previous slide" onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-card">
          <ChevronLeft />
        </Button>
        <Button size="icon" variant="outline" aria-label="Next slide" onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-card">
          <ChevronRight />
        </Button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setI(idx)}
              className={`h-3 rounded-full border-2 border-ink transition-all ${idx === i ? "w-8 bg-ink" : "w-3 bg-card"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
