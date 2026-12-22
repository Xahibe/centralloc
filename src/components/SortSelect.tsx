"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Trier
      <select
        value={searchParams.get("sort") || ""}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.delete("page");
          if (e.target.value) params.set("sort", e.target.value);
          else params.delete("sort");
          router.push(`/search?${params.toString()}`);
        }}
        className="h-10 rounded-full border border-gray-300 bg-white px-3 text-sm text-ink outline-none focus:border-brand"
      >
        <option value="">Plus récents</option>
        <option value="price_asc">Loyer croissant</option>
        <option value="price_desc">Loyer décroissant</option>
        <option value="score">Meilleure note</option>
      </select>
    </label>
  );
}
