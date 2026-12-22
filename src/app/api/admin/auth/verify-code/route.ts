import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Étape 2 du login : vérifie le code 6 chiffres envoyé par /request-code.
 * Si bon → marque le challenge usedAt=now. Le client peut alors appeler
 * signIn("credentials", {email, password, code}).
 * Réponse neutre en cas d'échec : « Code incorrect ou expiré ».
 */
export async function POST(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const bcrypt = (await import("bcryptjs")).default;

    const body = await req.json().catch(() => ({}));
    const emailRaw = typeof body.email === "string" ? body.email : "";
    const codeRaw = typeof body.code === "string" ? body.code : "";
    const email = emailRaw.trim().toLowerCase();
    const code = codeRaw.trim();

    const fail = () =>
      NextResponse.json(
        { ok: false, error: "Code incorrect ou expiré" },
        { status: 400 }
      );

    if (!email || !/^\d{6}$/.test(code)) return fail();

    const now = new Date();
    const challenge = await prisma.adminLoginChallenge.findFirst({
      where: {
        email,
        usedAt: null,
        expiresAt: { gte: now },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) return fail();
    if (challenge.attempts >= 5) return fail();

    const codeOk = await bcrypt.compare(code, challenge.codeHash);
    if (!codeOk) {
      await prisma.adminLoginChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return fail();
    }

    await prisma.adminLoginChallenge.update({
      where: { id: challenge.id },
      data: { usedAt: now },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[2FA] /verify-code :", e);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
