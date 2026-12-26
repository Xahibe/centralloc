"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "./EmptyState";

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface AdminTableProps<T> {
  data: T[];
  columns: Column<T>[];
  isLoading?: boolean;
  emptyMessage?: string;
  searchText?: (item: T) => string;
  searchPlaceholder?: string;
  /** Carte sur mesure pour le téléphone, à la place de la liste des colonnes. */
  card?: (item: T) => React.ReactNode;
}

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Tableau sur ordinateur, cartes empilées sur téléphone.
export function AdminTable<T>({ data, columns, isLoading, emptyMessage = "Aucune donnée.", searchText, searchPlaceholder = "Rechercher…", card }: AdminTableProps<T>) {
  const [query, setQuery] = useState("");

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const rows = searchText && query ? data.filter((d) => normalize(searchText(d)).includes(normalize(query))) : data;

  return (
    <div className="space-y-3">
      {searchText && data.length > 0 && (
        <label className="relative block sm:max-w-sm">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-11 w-full rounded-full border border-gray-300 bg-white pl-11 pr-4 text-base sm:text-sm outline-none focus:border-brand"
          />
        </label>
      )}

      {!rows.length ? (
        <div className="rounded-2xl border border-zinc-200 bg-white">
          <EmptyState message={query ? "Aucun résultat." : emptyMessage} />
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-zinc-200 bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col.header} className={col.className}>{col.header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((item, idx) => (
                  <TableRow key={(item as { id?: string }).id ?? idx}>
                    {columns.map((col) => (
                      <TableCell key={col.header} className={col.className}>{col.accessor(item)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ul className="space-y-3 md:hidden">
            {rows.map((item, idx) => (
              <li key={(item as { id?: string }).id ?? idx} className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 text-sm">
                {card ? card(item) : columns.map((col) => (
                  <div key={col.header} className="flex items-center justify-between gap-4">
                    <span className="text-muted">{col.header}</span>
                    <div className="min-w-0 break-words text-right">{col.accessor(item)}</div>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
