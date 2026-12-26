"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Building2, Home, Users, Receipt, Map, LogOut, BarChart3, ExternalLink } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const groups = [
  { title: null, items: [{ href: "/admin", label: "Tableau de bord", icon: LayoutDashboard }] },
  {
    title: "Gestion",
    items: [
      { href: "/admin/leads", label: "Demandes", icon: Users },
      { href: "/admin/properties", label: "Biens", icon: Home },
      { href: "/admin/agencies", label: "Agences", icon: Building2 },
      { href: "/admin/invoices", label: "Factures", icon: Receipt },
    ],
  },
  {
    title: "Suivi",
    items: [
      { href: "/admin/analytics", label: "Analytiques", icon: BarChart3 },
      { href: "/admin/map", label: "Carte", icon: Map },
    ],
  },
];

/** Menu latéral de l’administration sur ordinateur. Sur téléphone : AdminTabBar. */
export function AdminSidebar() {
  const pathname = usePathname();

  const content = (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex items-center justify-between p-4">
        <Logo />
      </div>
      <nav className="flex-1 overflow-y-auto px-3" aria-label="Administration">
        {groups.map((group, i) => (
          <div key={i} className="mb-4">
            {group.title && <p className="px-3 pb-1 text-xs font-semibold text-muted">{group.title}</p>}
            {group.items.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                    active ? "bg-white text-brand shadow-sm" : "text-ink hover:bg-white/70"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-zinc-200 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/70">
          <ExternalLink className="h-4 w-4" /> Voir le site
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/70">
          <LogOut className="h-4 w-4" /> Déconnexion
        </button>
      </div>
    </div>
  );

  return <aside className="hidden lg:block sticky top-0 h-screen w-60 flex-shrink-0 border-r border-zinc-200">{content}</aside>;
}
