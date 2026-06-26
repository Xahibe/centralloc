"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  Receipt,
  Map,
  LogOut,
  Menu,
  X,
  BarChart3,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { RippleButton } from "@/components/RippleButton";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/agencies", label: "Agences", icon: Building2 },
  { href: "/admin/properties", label: "Biens", icon: Home },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/invoices", label: "Factures", icon: Receipt },
  { href: "/admin/map", label: "Carte", icon: Map },
  { href: "/admin/analytics", label: "Analytiques", icon: BarChart3 },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);
  const closeMobile = () => setIsMobileOpen(false);

  const sidebarContent = (
    <>
      <div className="p-6 flex items-center justify-between">
        <Logo />
        <button
          onClick={closeMobile}
          className="lg:hidden p-2 rounded-full hover:bg-gray-100 transition"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium transition-colors",
                isActive
                  ? "bg-airbnb text-white"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <RippleButton
          variant="ghost"
          className="w-full justify-start text-gray-700"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="w-5 h-5 mr-2" />
          Déconnexion
        </RippleButton>
      </div>
    </>
  );

  return (
    <>
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-full shadow-md border border-gray-200"
        aria-label="Menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <aside className="hidden lg:flex w-64 bg-white border-r border-gray-200 h-screen sticky top-0 flex-col">
        {sidebarContent}
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobile}
        />
      )}

      <div
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </div>
    </>
  );
}