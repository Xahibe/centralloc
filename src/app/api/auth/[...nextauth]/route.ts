import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Gère GET et POST en transmettant à NextAuth de manière dynamique
export async function GET(req: NextRequest, ctx: { params: { nextauth: string[] } }) {
  return handleAuth(req, ctx);
}

export async function POST(req: NextRequest, ctx: { params: { nextauth: string[] } }) {
  return handleAuth(req, ctx);
}

async function handleAuth(req: NextRequest, ctx: { params: { nextauth: string[] } }) {
  // Pendant le build, NEXTAUTH_SECRET n'est pas encore disponible → on retourne un objet vide
  if (!process.env.NEXTAUTH_SECRET) {
    return NextResponse.json({});
  }

  // En production, on charge dynamiquement NextAuth et les options
  const { default: NextAuth } = await import("next-auth");
  const { authOptions } = await import("@/lib/auth");

  // On appelle NextAuth avec les bons paramètres
  return NextAuth(authOptions)(req, ctx);
}