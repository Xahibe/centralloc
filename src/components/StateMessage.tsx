import { cn } from "@/lib/utils";

// État vide ou en erreur : une icône, un titre, une explication et une action.
export function StateMessage({
  icon: Icon,
  title,
  text,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center", className)}>
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface">
        <Icon className="h-6 w-6 text-brand" />
      </div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
