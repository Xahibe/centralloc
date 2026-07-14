import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: any) {
  return handle(req, ctx);
}

export async function POST(req: NextRequest, ctx: any) {
  return handle(req, ctx);
}

async function handle(req: NextRequest, ctx: any) {
  // Pendant le build, NEXTAUTH_SECRET est absente → on répond juste un objet vide
  if (!process.env.NEXTAUTH_SECRET) {
    return new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } });
  }

  // En production, on charge NextAuth dynamiquement
  const { default: NextAuth } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");

  // On transmet la requête et le contexte (qui contient les params [...nextauth])
  return NextAuth(authOptions)(req as any, ctx);
}