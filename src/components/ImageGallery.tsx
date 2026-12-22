"use client";

import { useRef, useState } from "react";
import { SmartImage } from "./Eco";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ImageGalleryProps {
  images: { url: string; alt: string }[];
}

export function ImageGallery({ images }: ImageGalleryProps) {
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);

  if (!images.length) {
    return (
      <div className="aspect-[4/3] sm:aspect-[16/9] bg-gray-100 rounded-2xl flex items-center justify-center">
        <p className="text-gray-400">Aucune photo</p>
      </div>
    );
  }

  const goTo = (index: number) => {
    setCurrent((index + images.length) % images.length);
  };

  return (
    <div className="space-y-4">
      <div
        className="relative aspect-[4/3] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-gray-100"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || images.length < 2) return;
          const delta = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > 40) goTo(current + (delta < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <SmartImage
          src={images[current].url}
          alt={images[current].alt}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 66vw"
          priority
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() => goTo(current - 1)}
              aria-label="Photo précédente"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3 shadow transition"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button
              onClick={() => goTo(current + 1)}
              aria-label="Photo suivante"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3 shadow transition"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </>
        )}
        <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
          {current + 1} / {images.length}
        </div>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              aria-label={`Voir la photo ${idx + 1}`}
              className={`relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition ${
                idx === current ? "border-brand" : "border-transparent"
              }`}
            >
              <SmartImage
                src={img.url}
                alt={img.alt}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}