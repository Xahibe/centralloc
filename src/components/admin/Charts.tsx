// Graphiques légers en HTML/CSS : pas de bibliothèque à charger.
export function Panel({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-zinc-200 bg-white p-5 ${className}`}>
      <h2 className="mb-4 text-sm font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function KpiCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 break-words text-xl sm:text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="py-8 text-center text-sm text-muted">{text}</p>;
}

export function ColumnChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-44 items-stretch gap-2" role="img" aria-label={data.map((d) => `${d.label} : ${d.value}`).join(", ")}>
      {data.map((d) => (
        <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="text-xs font-semibold text-ink">{d.value}</span>
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t-md bg-brand" style={{ height: d.value ? `${(d.value / max) * 100}%` : "2px" }} />
          </div>
          <span className="truncate text-xs text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function BarList({ data, empty = "Aucune donnée." }: { data: { label: string; value: number; detail?: string }[]; empty?: string }) {
  if (!data.length) return <Empty text={empty} />;
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={`${d.label}-${i}`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate text-ink">{d.label}</span>
            <span className="flex-shrink-0 font-semibold text-ink">{d.detail ?? d.value}</span>
          </div>
          <div className="h-2 rounded-full bg-surface">
            <div className="h-2 rounded-full bg-brand" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
