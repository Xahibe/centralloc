export const dynamic = "force-dynamic";

async function handler(req: Request) {
  // Pendant le build, la variable NEXTAUTH_SECRET est absente → on répond juste un objet vide
  if (!process.env.NEXTAUTH_SECRET) {
    return new Response("{}", { status: 200 });
  }

  // En production, on charge dynamiquement NextAuth et les options
  const { default: NextAuth } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");
  return NextAuth(authOptions)(req, {} as any);
}

export { handler as GET, handler as POST };