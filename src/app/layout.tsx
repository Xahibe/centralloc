 import type { Metadata } from "next";
import { Nunito } from "next/font/google";
// @ts-ignore
import "./globals.css";
import { Providers } from "./providers";
import { Footer } from "@/components/Footer";
import { ConditionalHeader } from "@/components/ConditionalHeader";
import { Analytics } from '@vercel/analytics/next';

const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  icons: "/favicon.svg",
  title: {
    default: "CentralLoc – Trouvez votre chez-vous, en un clic",
    template: "%s | CentralLoc",
  },
  description:
    "Plateforme centralisée de location immobilière en Afrique. Appartements, villas, chambres d'hôtel vérifiées. Photos réelles, état sanitaire, prix transparents.",
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "CentralLoc",
    title: "CentralLoc – Trouvez votre chez-vous, en un clic",
    description:
      "Plateforme centralisée de location immobilière en Afrique. Appartements, villas, chambres d'hôtel vérifiées.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CentralLoc – Trouvez votre chez-vous, en un clic",
    description:
      "Plateforme centralisée de location immobilière en Afrique.",
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={nunito.variable}>
      <body className="min-h-screen bg-white font-sans text-gray-900 antialiased flex flex-col">
        <Providers>
          <ConditionalHeader />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}