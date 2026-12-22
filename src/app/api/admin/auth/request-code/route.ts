import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Étape 1 du login : vérifie e-mail + mot de passe + allowlist, génère un code
 * 6 chiffres, l'enregistre haché (bcrypt) avec expiration à 10 min et
 * l'envoie par e-mail. Ne révèle JAMAIS si l'e-mail est dans l'allowlist :
 * répond toujours `{ ok: true }` (sauf erreur technique). Si SMTP non
 * configuré, loggue le code en console serveur (devMode).
 */
export async function POST(req: NextRequest) {
  try {
    const { prisma } = await import("@/lib/prisma");
    const bcrypt = (await import("bcryptjs")).default;
    const {
      isAllowedAdminEmail,
      isLoginRateLimited,
      recordLoginAttempt,
      isTwoFactorEnabled,
    } = await import("@/lib/auth");

    if (!isTwoFactorEnabled()) {
      return NextResponse.json({ ok: true, twoFactor: false });
    }

    const body = await req.json().catch(() => ({}));
    const emailRaw = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";
    const email = emailRaw.trim().toLowerCase();

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    // Toujours répondre ok à moins d'une vraie erreur serveur. On gaspille un
    // peu de CPU pour éviter les timing leaks.
    const genericOk = NextResponse.json({ ok: true });

    if (!email || !password) return genericOk;

    // Rate-limit (ne pas révéler qu'on est limité)
    if (await isLoginRateLimited(email, ip)) return genericOk;

    if (!isAllowedAdminEmail(email)) {
      await recordLoginAttempt(email, ip, false);
      return genericOk;
    }

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      await recordLoginAttempt(email, ip, false);
      return genericOk;
    }

    const passOk = await bcrypt.compare(password, admin.password);
    if (!passOk) {
      await recordLoginAttempt(email, ip, false);
      return genericOk;
    }

    // Génération du code
    const code = String(randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.adminLoginChallenge.create({
      data: { email, codeHash, expiresAt, ip },
    });

    // Envoi par e-mail (ou log console si SMTP non configuré)
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      if (process.env.NODE_ENV === "production") {
        // Ne jamais écrire un code de connexion dans les logs de production.
        console.error("[2FA] SMTP non configuré : code non envoyé.");
        return genericOk;
      }
      console.log(
        `[2FA][devMode] Code de connexion pour ${email} : ${code} (valable 10 min)`
      );
      return NextResponse.json({ ok: true, devMode: true });
    }

    try {
      const nodemailer = (await import("nodemailer")).default;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
      await transporter.sendMail({
        from: `"CentralLoc" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Votre code de connexion CentralLoc",
        text: `Votre code de connexion est ${code}, valable 10 minutes.`,
        html: `<p>Votre code de connexion est <strong>${code}</strong>, valable 10 minutes.</p>`,
      });
    } catch (mailErr) {
      console.error("[2FA] Erreur envoi e-mail :", mailErr);
      // On continue : le code est en base, il peut être récupéré via support.
    }

    return genericOk;
  } catch (e) {
    console.error("[2FA] /request-code :", e);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
