import type { Metadata, Viewport } from "next";
import { getServerSession } from "next-auth";
import { AdminSidebar } from "@/components/AdminSidebar";
import { AdminTabBar } from "@/components/admin/AdminTabBar";
import { authOptions } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Gestion",
  manifest: "/gestion.webmanifest",
  icons: { icon: "/icons/gestion-192x192.png", apple: "/icons/gestion-apple-180x180.png" },
  appleWebApp: { capable: true, title: "Gestion", statusBarStyle: "default" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FFFFFF", viewportFit: "cover" };

async function pendingLeads() {
  try {
    const { prisma } = await import("@/lib/prisma");
    return await prisma.lead.count({ where: { status: "SENT", property: { isNot: null } } });
  } catch (error) {
    console.error("Compteur de demandes :", error);
    return 0;
  }
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  // Page de connexion : ni menu ni bandeau tant qu'il n'y a pas de session.
  if (!session) return <>{children}</>;

  return (
    <div className="lg:flex min-h-screen bg-neutral-50">
      <AdminSidebar />
      <AdminTabBar pending={await pendingLeads()} email={email ?? ""} />
      <main className="flex-1 min-w-0">
        {email && (
          <p className="hidden truncate border-b border-zinc-200 bg-white px-8 py-2 text-right text-xs text-muted lg:block">
            Connecté : <strong className="text-ink">{email}</strong>
          </p>
        )}
        <div className="mx-auto max-w-6xl p-4 pb-28 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
