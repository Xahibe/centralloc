import type { Metadata } from "next";

// Page personnelle : rien à montrer dans un moteur de recherche.
export const metadata: Metadata = { title: "Mes favoris", robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
