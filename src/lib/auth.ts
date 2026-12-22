import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

/**
 * Lit la liste des e-mails administrateurs autorisés depuis la variable
 * d'environnement ADMIN_EMAILS (séparés par des virgules).
 * Les entrées sont trim + lowercase.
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
 * Fail-closed : si l'allowlist est vide ou l'e-mail absent → faux.
 */
export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowlist = getAdminAllowlist();
  if (allowlist.size === 0) return false;
  return allowlist.has(email.trim().toLowerCase());
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Administration",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();

        // Allowlist : refus silencieux si l'e-mail n'y est pas (pour ne pas
        // révéler qui est admin).
        if (!isAllowedAdminEmail(email)) return null;

        const admin = await prisma.admin.findUnique({ where: { email } });
        if (!admin) return null;
        const isValid = await bcrypt.compare(credentials.password, admin.password);
        if (!isValid) return null;
        return { id: admin.id, email: admin.email };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  callbacks: {
    // Second filet : même si un autre provider est ajouté plus tard,
    // seuls les e-mails de l'allowlist peuvent se connecter.
    async signIn({ user }) {
      return isAllowedAdminEmail(user?.email);
    },
  },
  // NextAuth lit `secret` à la requête (pas au build). Pas de fallback.
  secret: process.env.NEXTAUTH_SECRET,
};
