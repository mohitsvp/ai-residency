"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, title, bg }: { images: string[]; title: string; bg: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="space-y-4">
      <div className={`${bg} relative aspect-square overflow-hidden rounded-3xl border-2 border-ink shadow-pop-lg`}>
        <Image
          key={images[i]}
          src={images[i]}
          alt={`${title} (photo ${i + 1} of ${images.length})`}
          fill
          priority
          sizes="(min-width:768px) 45vw, 100vw"
          className="object-contain p-6"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {images.map((src, idx) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${idx + 1}`}
              aria-current={idx === i}
              onClick={() => setI(idx)}
              className={`${bg} relative size-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink transition-all ${
                idx === i ? "shadow-pop -translate-y-0.5" : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
