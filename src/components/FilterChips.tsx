import Link from "next/link";
import { PROPERTY_TYPES } from "@/lib/propertyLabels";

type Params = Record<string, string | undefined>;

function href(params: Params, key: string, value: string) {
  const next = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
  if (next.get(key) === value) next.delete(key);
  else next.set(key, value);
  next.delete("page");
  return `/search?${next.toString()}`;
}

export function FilterChips({ params }: { params: Params }) {
  const chips = [
    ...Object.entries(PROPERTY_TYPES).map(([value, label]) => ({ key: "type", value, label })),
    { key: "maxPrice", value: "100000", label: "≤ 100 000 F" },
    { key: "maxPrice", value: "250000", label: "≤ 250 000 F" },
    { key: "sanitaryScore", value: "4", label: "Note 4+" },
  ];
  return (
    <ul className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" aria-label="Filtres rapides">
      {chips.map((c) => {
        const active = params[c.key] === c.value;
        return (
          <li key={c.key + c.value} className="flex-shrink-0">
            <Link href={href(params, c.key, c.value)} aria-current={active ? "true" : undefined} className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium ${active ? "border-brand bg-brand text-white" : "border-gray-300 bg-white text-ink hover:border-brand"}`}>
              {c.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
