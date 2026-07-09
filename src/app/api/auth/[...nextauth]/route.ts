export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { authOptions } = await import("@/lib/auth");
  const NextAuth = (await import("next-auth")).default;
  return NextAuth(authOptions)(req, {} as any);
}

export async function POST(req: Request) {
  const { authOptions } = await import("@/lib/auth");
  const NextAuth = (await import("next-auth")).default;
  return NextAuth(authOptions)(req, {} as any);
}