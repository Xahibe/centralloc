"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { Menu, X } from "lucide-react";

export function PublicHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Logo />

          <nav className="hidden md:flex items-center gap-4">
            <Link
              href="/search"
              className="text-sm font-medium text-gray-700 hover:text-airbnb transition"
            >
              Explorer
            </Link>
            <Link
              href="/nearby"
              className="text-sm font-medium text-gray-700 hover:text-airbnb transition"
            >
              Autour de moi
            </Link>
            <Link
              href="/favoris"
              className="text-sm font-medium text-gray-700 hover:text-airbnb transition"
            >
              Favoris
            </Link>
            <Link
              href="/about"
              className="text-sm font-medium text-gray-700 hover:text-airbnb transition"
            >
              À propos
            </Link>
          </nav>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-full hover:bg-gray-100 transition"
            aria-label="Menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-3">
            <Link
              href="/search"
              className="block text-sm font-medium text-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Explorer
            </Link>
            <Link
              href="/nearby"
              className="block text-sm font-medium text-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Autour de moi
            </Link>
            <Link
              href="/favoris"
              className="block text-sm font-medium text-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Favoris
            </Link>
            <Link
              href="/about"
              className="block text-sm font-medium text-gray-700"
              onClick={() => setIsOpen(false)}
            >
              À propos
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}