import { Toasts } from "@/components/Toasts";
import { AdminSidebar } from "@/components/AdminSidebar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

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
      <Toasts />
      <AdminSidebar />
      <main className="flex-1 min-w-0">
        {email && (
          <p className="truncate border-b border-zinc-200 bg-white px-4 lg:px-8 py-2 text-right text-xs text-muted">
            Connecté : <strong className="text-ink">{email}</strong>
          </p>
        )}
        <div className="mx-auto max-w-6xl p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
