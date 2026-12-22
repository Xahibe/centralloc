import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { PROPERTY_TYPES, AMENITY_LABELS } from "@/lib/propertyLabels";

export function Compare({ items }: { items: any[] }) {
  const show = (v: unknown, unit = "") => (v == null || v === "" ? "—" : `${v}${unit}`);
  const rows: [string, (p: any) => string][] = [
    ["Loyer par mois", (p) => formatPrice(p.pricePerMonth)],
    ["Localité", (p) => p.location],
    ["Type", (p) => PROPERTY_TYPES[p.type] || p.type],
    ["Note sanitaire", (p) => `${p.sanitaryScore}/5`],
    ["Surface", (p) => show(p.area, " m²")],
    ["Chambres", (p) => show(p.bedrooms)],
    ["Salles de bain", (p) => show(p.bathrooms)],
    ["Caution", (p) => show(p.depositMonths, " mois")],
    ["Avance", (p) => show(p.advanceMonths, " mois")],
    ["Frais d’agence", (p) => (p.agencyFee == null ? "—" : formatPrice(p.agencyFee))],
    ["Équipements", (p) => p.amenities?.map((a: string) => AMENITY_LABELS[a] || a).join(", ") || "—"],
  ];
  return (
    <section className="mb-8 overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200">
            <th className="sticky left-0 bg-white p-3"><span className="sr-only">Critère</span></th>
            {items.map((p) => (
              <th key={p.id} className="p-3 align-top"><Link href={`/property/${p.id}`} className="font-semibold text-brand">{p.title}</Link></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-zinc-100 last:border-0">
              <th scope="row" className="sticky left-0 bg-white p-3 font-medium text-muted">{label}</th>
              {items.map((p) => <td key={p.id} className="p-3">{value(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
