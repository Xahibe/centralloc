 import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
// @ts-ignore
import "leaflet/dist/leaflet.css";
// @ts-ignore
import "./globals.css";
import { SITE_URL } from "@/lib/seo";
import { Providers } from "./providers";
import { cookies } from "next/headers";
import { EcoProvider } from "@/components/Eco";
import { Footer } from "@/components/Footer";
import { ConditionalHeader } from "@/components/ConditionalHeader";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const title = "CentralLoc – Appartements, maisons et chambres à louer en Afrique de l’Ouest";
const description = "Louez un appartement, une maison, une villa ou une chambre d’hôtel près des lieux de votre quotidien. Photos, prix et carte avant de vous déplacer.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: "/favicon.svg",
  title: { default: title, template: "%s | CentralLoc" },
  description,
  openGraph: { type: "website", locale: "fr_FR", siteName: "CentralLoc", title, description, images: [{ url: "/partage.png", width: 1200, height: 630, alt: "CentralLoc" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/partage.png"] },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  // Pas d'adresse de référence ici : elle serait héritée par toutes les pages.
  verification: process.env.GOOGLE_VERIFICATION ? { google: process.env.GOOGLE_VERIFICATION } : undefined,
  manifest: "/manifest.json",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="min-h-screen bg-white font-sans text-ink antialiased flex flex-col">
        <Providers>
          <EcoProvider eco={(await cookies()).get("eco")?.value === "1"}>
            <ConditionalHeader />
            <div className="flex-1">{children}</div>
            <Footer />
          </EcoProvider>
        </Providers>
      </body>
    </html>
  );
}