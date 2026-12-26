"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ArrowLeft, BarChart3, Building2, Download, ExternalLink, Home, LayoutDashboard, LogOut, Map, MoreHorizontal, Plus, Receipt, Users } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Image from "next/image";
import { NotificationToggle } from "./NotificationToggle";
import { SHEET } from "./sheet";

const MORE = [
  { href: "/admin/agencies", label: "Agences", icon: Building2 },
  { href: "/admin/invoices", label: "Factures", icon: Receipt },
  { href: "/admin/analytics", label: "Analytiques", icon: BarChart3 },
  { href: "/admin/map", label: "Carte", icon: Map },
];

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Coque de l'application sur téléphone : bandeau en haut, onglets en bas, sous le pouce. */
export function AdminTabBar({ pending, email }: { pending: number; email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [more, setMore] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const lastRefresh = useRef(Date.now());

  // Fiche d'un bien en cours de saisie : plein écran, sans onglets.
  const editing = /^\/admin\/properties\/[^/]+$/.test(pathname);

  useEffect(() => setMore(false), [pathname]);

  useEffect(() => {
    const onInstall = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => setInstall(null);
    window.addEventListener("beforeinstallprompt", onInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // En revenant sur l'application, on recharge les demandes sans action de l'utilisateur.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible" || editing || Date.now() - lastRefresh.current < 30_000) return;
      lastRefresh.current = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [editing, router]);

  const tab = (href: string, label: string, Icon: typeof Home, badge = 0) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${active ? "text-brand" : "text-muted"}`}>
        <span className="relative">
          <Icon className="h-6 w-6" aria-hidden />
          {badge > 0 && (
            <span className="absolute -right-3 -top-1.5 min-w-5 rounded-full bg-brand px-1 text-center text-xs font-bold leading-5 text-white">
              {badge > 99 ? "99+" : badge}
              <span className="sr-only"> en attente</span>
            </span>
          )}
        </span>
        {label}
      </Link>
    );
  };

  const row = "flex h-14 w-full items-center gap-4 text-left text-base font-medium text-ink";
  const moreActive = MORE.some((m) => pathname.startsWith(m.href));

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-zinc-200 bg-white px-4 lg:hidden">
        {editing ? (
          <Link href="/admin/properties" className="-ml-2 flex h-12 items-center gap-2 px-2 font-semibold">
            <ArrowLeft className="h-5 w-5" aria-hidden /> Biens
          </Link>
        ) : (
          <Link href="/admin" className="flex items-center gap-2.5 text-lg font-bold">
            <Image src="/icons/gestion-192x192.png" width={32} height={32} alt="" /> CentralLoc Gestion
          </Link>
        )}
      </header>

      {!editing && (
        <nav aria-label="Administration" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {tab("/admin", "Accueil", LayoutDashboard)}
          {tab("/admin/leads", "Demandes", Users, pending)}
          <Link href="/admin/properties/new" className="flex h-16 items-center justify-center" aria-label="Ajouter un bien">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white">
              <Plus className="h-6 w-6" aria-hidden />
            </span>
          </Link>
          {tab("/admin/properties", "Biens", Home)}
          <Dialog open={more} onOpenChange={setMore}>
            <DialogTrigger className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${moreActive ? "text-brand" : "text-muted"}`}>
              <MoreHorizontal className="h-6 w-6" aria-hidden /> Plus
            </DialogTrigger>
            <DialogContent className={SHEET} aria-describedby={undefined}>
              <DialogTitle className="text-xl font-bold">Plus</DialogTitle>
              <ul className="divide-y divide-zinc-100">
                {MORE.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className={row}><m.icon className="h-5 w-5 text-muted" aria-hidden /> {m.label}</Link>
                  </li>
                ))}
                <li><NotificationToggle className={row} /></li>
                {install && (
                  <li>
                    <button className={`${row} text-brand`} onClick={async () => { await install.prompt(); setInstall(null); setMore(false); }}>
                      <Download className="h-5 w-5" aria-hidden /> Installer l’application
                    </button>
                  </li>
                )}
                <li>
                  <a href="/" target="_blank" className={row}><ExternalLink className="h-5 w-5 text-muted" aria-hidden /> Voir le site</a>
                </li>
                <li>
                  <button className={row} onClick={() => signOut({ callbackUrl: "/admin/login" })}>
                    <LogOut className="h-5 w-5 text-muted" aria-hidden />
                    <span className="min-w-0">
                      Déconnexion
                      <span className="block truncate text-sm font-normal text-muted">{email}</span>
                    </span>
                  </button>
                </li>
              </ul>
            </DialogContent>
          </Dialog>
        </nav>
      )}
    </>
  );
}
