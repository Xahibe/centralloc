import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin, handleAdminGuardError } from "@/lib/adminGuard";
import { prisma } from "@/lib/prisma";
import { notifyAdmins, pushPublicKey } from "@/lib/push";

export const dynamic = "force-dynamic";

const subscription = z.object({
  endpoint: z.string().url().startsWith("https://").max(1000),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
});

const guard = (run: (req: NextRequest, email: string) => Promise<NextResponse>) => async (req: NextRequest) => {
  try {
    const session = await assertAdmin(req);
    return await run(req, session.user!.email!);
  } catch (error) {
    const denied = handleAdminGuardError(error);
    if (denied) return denied;
    console.error("Erreur /api/admin/push :", error);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
};

export const GET = guard(async () => NextResponse.json({ publicKey: await pushPublicKey() }));

/** Inscrit ce téléphone et lui envoie aussitôt une notification d'essai. */
export const POST = guard(async (req, adminEmail) => {
  const parsed = subscription.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Inscription invalide" }, { status: 400 });
  const { endpoint, keys } = parsed.data;
  const data = { ...keys, adminEmail };
  await prisma.pushSubscription.upsert({ where: { endpoint }, create: { endpoint, ...data }, update: data });
  const sent = await notifyAdmins({ title: "Notifications activées", body: "Vous serez prévenu ici à chaque nouvelle demande.", url: "/admin/leads" }, endpoint);
  return NextResponse.json({ success: true, tested: sent === 1 });
});

export const DELETE = guard(async (req) => {
  const { endpoint } = await req.json().catch(() => ({}));
  if (typeof endpoint === "string") await prisma.pushSubscription.deleteMany({ where: { endpoint } });
  return NextResponse.json({ success: true });
});
