import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export const getAuthOptions = (): NextAuthOptions => {
  return {
    providers: [
      CredentialsProvider({
        name: "Administration",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Mot de passe", type: "password" },
        },
        async authorize(credentials) {
          try {
            if (!credentials?.email || !credentials?.password) return null;
            const admin = await prisma.admin.findUnique({
              where: { email: credentials.email },
            });
            if (!admin) return null;
            const isValid = await bcrypt.compare(credentials.password, admin.password);
            if (!isValid) return null;
            return { id: admin.id, email: admin.email };
          } catch (error) {
            console.error("Authorization error:", error);
            return null;
          }
        },
      }),
    ],
    session: { strategy: "jwt" },
    pages: { signIn: "/admin/login" },
    secret: process.env.NEXTAUTH_SECRET || "temporary-build-secret",
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.sub = user.id;
        }
        return token;
      },
    },
  };
};

// For backward compatibility, export a static version
export const authOptions = getAuthOptions();