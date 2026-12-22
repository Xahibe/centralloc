import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Laisser passer la page de login et les endpoints d'auth NextAuth
  // ainsi que les routes 2FA (request-code, verify-code) qui sont par
  // design pré-session.
  if (
    pathname.startsWith("/admin/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/admin/auth")
  ) {
    const response = NextResponse.next();
    if (pathname.startsWith("/admin")) {
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return response;
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  // Vérification forte : token JWT NextAuth décodé avec le secret.
  const secret = process.env.NEXTAUTH_SECRET;
  const token = secret
    ? await getToken({ req: request, secret })
    : null;

  // Allowlist : on vérifie aussi l'e-mail présent dans le token.
  const allowlistRaw = process.env.ADMIN_EMAILS || "";
  const allowlist = new Set(
    allowlistRaw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
  const tokenEmail =
    typeof token?.email === "string" ? token.email.trim().toLowerCase() : null;
  const emailOk =
    allowlist.size > 0 && tokenEmail !== null && allowlist.has(tokenEmail);

  if (!token || !emailOk) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Non autorisé" },
        {
          status: 401,
          headers: { "X-Robots-Tag": "noindex, nofollow" },
        }
      );
    }
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
