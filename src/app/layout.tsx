 import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
// @ts-ignore
import "./globals.css";
import { Providers } from "./providers";
import { cookies, headers } from "next/headers";
import { LITE_SCRIPT, liteFromHeaders } from "@/lib/lite";
import { EcoProvider } from "@/components/Eco";
import { Footer } from "@/components/Footer";
import { ConditionalHeader } from "@/components/ConditionalHeader";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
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
  const lite = liteFromHeaders(cookies().get("eco")?.value, (name) => headers().get(name));
  return (
    <html lang="fr" className={jakarta.variable} data-lite={lite ? "" : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LITE_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased flex flex-col">
        <Providers>
          <EcoProvider eco={lite}>
            <ConditionalHeader />
            <div className="flex-1">{children}</div>
            <Footer />
          </EcoProvider>
        </Providers>
      </body>
    </html>
  );
}