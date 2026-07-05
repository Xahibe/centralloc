import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Si NEXTAUTH_SECRET n'est pas défini (pendant le build Vercel), on renvoie un handler vide
if (!process.env.NEXTAUTH_SECRET) {
  const emptyHandler = () => new Response("{}", { status: 200 });
  export { emptyHandler as GET, emptyHandler as POST };
} else {
  const handler = NextAuth(authOptions);
  export { handler as GET, handler as POST };
}