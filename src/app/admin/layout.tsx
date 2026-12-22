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
    <div className="flex min-h-screen bg-neutral-50">
      <AdminSidebar />
      <main className="flex-1 overflow-x-auto">
        {email && (
          <div className="bg-neutral-100 border-b border-neutral-200 px-6 py-2 text-xs text-neutral-700 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-orange-700" />
            <span>
              Vous êtes connecté en tant qu&apos;administrateur —{" "}
              <strong>{email}</strong>
            </span>
          </div>
        )}
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
