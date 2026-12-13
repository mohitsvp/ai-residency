import { Star } from "lucide-react";

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} stroke-ink ${rating >= n - 0.25 ? "fill-sun" : "fill-transparent"}`} />
      ))}
    </span>
  );
}
