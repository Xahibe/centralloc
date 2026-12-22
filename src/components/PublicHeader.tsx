"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";

const links = [
  { href: "/search", label: "Explorer" },
  { href: "/nearby", label: "Ma journée" },
  { href: "/favoris", label: "Favoris" },
  { href: "/about", label: "À propos" },
];

export function PublicHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Logo />

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${pathname === l.href ? "bg-surface text-brand" : "text-gray-700 hover:text-brand"}`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/proposer" className="ml-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">Proposer un bien</Link>
          </nav>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-3 rounded-full hover:bg-gray-100 transition"
            aria-label="Menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="menu-in md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setIsOpen(false)}
                className={`block py-3 text-base font-medium ${pathname === l.href ? "text-brand" : "text-gray-700"}`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/proposer" onClick={() => setIsOpen(false)} className="my-2 block rounded-full bg-ink py-3 text-center font-semibold text-white">Proposer un bien</Link>
          </div>
        </div>
      )}
    </header>
  );
}