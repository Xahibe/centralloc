import { NextRequest, NextResponse } from "next/server";
import { getServerSession, Session } from "next-auth";
import { authOptions, isAllowedAdminEmail } from "./auth";

/**
 * Erreur levée par `assertAdmin` quand l'appelant n'est pas un admin autorisé.
 * Encapsule la `NextResponse` à renvoyer (401 JSON) pour simplifier les routes.
 */
export class AdminGuardError extends Error {
  response: NextResponse;
  constructor(response: NextResponse) {
    super("AdminGuardError");
    this.response = response;
  }
}

/**
 * Vérifie que la requête provient d'un admin authentifié ET présent dans
 * l'allowlist ADMIN_EMAILS. Renvoie la session en cas de succès.
 *
 * Usage dans une route API :
 *   try {
 *     const session = await assertAdmin(req);
 *     // ...
 *   } catch (e) {
 *     if (e instanceof AdminGuardError) return e.response;
 *     throw e;
 *   }
 *
 * Ou plus simplement avec le helper `withAdmin()` ci-dessous.
 */
export async function assertAdmin(_req: NextRequest): Promise<Session> {
  const session = await getServerSession(authOptions);
  if (!session || !isAllowedAdminEmail(session.user?.email)) {
    throw new AdminGuardError(
      NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    );
  }
  return session;
}

/**
 * Utilitaire : transforme l'AdminGuardError en réponse. À placer dans un
 * catch des handlers de route.
 */
export function handleAdminGuardError(e: unknown): NextResponse | null {
  if (e instanceof AdminGuardError) return e.response;
  return null;
}
