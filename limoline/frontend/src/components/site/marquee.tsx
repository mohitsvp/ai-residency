const ITEMS = ["NEW DROP", "FREE SHIPPING 999+", "NO CAP, JUST FIT", "OVERSIZED ONLY", "LIMITED RUN", "THRIFT-CORE"];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-b-2 border-ink bg-ink py-2 text-cream" aria-hidden>
      <div className="flex w-max animate-marquee whitespace-nowrap font-heading text-sm font-extrabold tracking-widest">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 gap-8 pr-8">
            {row.map((t, i) => (
              <span key={i} className="flex items-center gap-8">{t} <span className="text-pink">✶</span></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
