import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

/**
 * Lit la liste des e-mails administrateurs autorisés depuis la variable
 * d'environnement ADMIN_EMAILS (séparés par des virgules).
 */
function getAdminAllowlist(): Set<string> {
  const raw = process.env.ADMIN_EMAILS;
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Vrai si l'e-mail fait partie de ADMIN_EMAILS.
 * Fail-closed : allowlist vide ou e-mail absent → faux.
 */
export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowlist = getAdminAllowlist();
  if (allowlist.size === 0) return false;
  return allowlist.has(email.trim().toLowerCase());
}

/** Extrait l'IP de l'objet req passé par NextAuth à authorize(). */
function extractIp(req: unknown): string {
  try {
    const anyReq = req as {
      headers?: Record<string, string | string[] | undefined> | Headers;
    };
    const h = anyReq?.headers;
    if (!h) return "unknown";
    if (typeof (h as Headers).get === "function") {
      const fwd = (h as Headers).get("x-forwarded-for");
      if (fwd) return fwd.split(",")[0].trim();
      const real = (h as Headers).get("x-real-ip");
      if (real) return real;
      return "unknown";
    }
    const plain = h as Record<string, string | string[] | undefined>;
    const fwd = plain["x-forwarded-for"];
    if (typeof fwd === "string") return fwd.split(",")[0].trim();
    if (Array.isArray(fwd)) return fwd[0];
    const real = plain["x-real-ip"];
    if (typeof real === "string") return real;
    return "unknown";
  } catch {
    return "unknown";
  }
}

export async function recordLoginAttempt(
  email: string,
  ip: string,
  success: boolean
): Promise<void> {
  try {
    await prisma.loginAttempt.create({ data: { email, ip, success } });
  } catch {
    // Migration non jouée ou erreur DB : on n'empêche pas le flux, mais on signale.
    console.error("[auth] Impossible d'écrire LoginAttempt (migration manquante ?)");
  }
}

/**
 * Vrai si (email) ou (ip) a dépassé 5 tentatives échouées dans les 15 dernières
 * minutes. En cas d'erreur DB, on retombe à `false` (fail-open) pour ne pas
 * casser l'app ; à ajuster si l'on veut un comportement plus strict.
 */
export async function isLoginRateLimited(
  email: string,
  ip: string
): Promise<boolean> {
  try {
    const since = new Date(Date.now() - 15 * 60 * 1000);
    const [byEmail, byIp] = await Promise.all([
      prisma.loginAttempt.count({
        where: { email, success: false, createdAt: { gte: since } },
      }),
      prisma.loginAttempt.count({
        where: { ip, success: false, createdAt: { gte: since } },
      }),
    ]);
    return byEmail >= 5 || byIp >= 5;
  } catch {
    return false;
  }
}

/**
 * La 2FA est activée explicitement (ADMIN_2FA_ENABLED="true"), une fois la base
 * à jour et le SMTP configuré, pour ne pas bloquer l'accès au déploiement.
 */
export function isTwoFactorEnabled(): boolean {
  return process.env.ADMIN_2FA_ENABLED === "true";
}

/** Vérifie le code du dernier challenge valide et le consomme (usage unique). */
async function consumeChallenge(email: string, code: string): Promise<boolean> {
  try {
    const challenge = await prisma.adminLoginChallenge.findFirst({
      where: { email, usedAt: null, expiresAt: { gte: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!challenge || challenge.attempts >= 5) return false;

    if (!(await bcrypt.compare(code, challenge.codeHash))) {
      await prisma.adminLoginChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return false;
    }

    // Condition usedAt: null → deux requêtes simultanées ne peuvent pas réussir.
    const { count } = await prisma.adminLoginChallenge.updateMany({
      where: { id: challenge.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    return count === 1;
  } catch (e) {
    console.error("[auth] Vérification 2FA impossible :", e);
    return false;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Administration",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
        code: { label: "Code 2FA", type: "text" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();
        const ip = extractIp(req);

        // 1. Allowlist (refus silencieux)
        if (!isAllowedAdminEmail(email)) {
          await recordLoginAttempt(email, ip, false);
          return null;
        }

        // 2. Rate limiting
        if (await isLoginRateLimited(email, ip)) return null;

        // 3. Admin + password
        const admin = await prisma.admin.findUnique({ where: { email } });
        if (!admin) {
          await recordLoginAttempt(email, ip, false);
          return null;
        }
        const isValid = await bcrypt.compare(credentials.password, admin.password);
        if (!isValid) {
          await recordLoginAttempt(email, ip, false);
          return null;
        }

        // 4. 2FA (si activée)
        if (isTwoFactorEnabled()) {
          const code = credentials.code?.trim() ?? "";
          if (!/^\d{6}$/.test(code) || !(await consumeChallenge(email, code))) {
            await recordLoginAttempt(email, ip, false);
            return null;
          }
        }

        await recordLoginAttempt(email, ip, true);
        return { id: admin.id, email: admin.email };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  callbacks: {
    async signIn({ user }) {
      return isAllowedAdminEmail(user?.email);
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
