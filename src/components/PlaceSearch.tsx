"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LocateFixed, Search } from "lucide-react";

export function PlaceSearch() {
  const router = useRouter();
  const [place, setPlace] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (place.trim().length >= 3) router.push(`/nearby?place=${encodeURIComponent(place.trim())}`);
      }}
      className="flex h-14 items-center rounded-full border border-gray-200 bg-white p-1.5 pl-5 shadow-md"
    >
      <LocateFixed className="mr-2 h-5 w-5 flex-shrink-0 text-brand" aria-hidden />
      <input
        value={place}
        onChange={(e) => setPlace(e.target.value)}
        aria-label="Un lieu que vous connaissez"
        placeholder="École, bureau, marché…"
        className="mr-2 min-w-0 flex-1 text-ellipsis bg-transparent py-2 text-base text-ink outline-none sm:text-sm"
      />
      <button type="submit" aria-label="Chercher autour de ce lieu" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark">
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}
