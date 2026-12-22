import type { NextRequest } from "next/server";
import type { Session } from "next-auth";
import { prisma } from "./prisma";

type Jsonable = Record<string, unknown> | unknown[] | null | undefined;

export interface AdminActionInput {
  action: string;
  entity?: string | null;
  entityId?: string | null;
  before?: Jsonable;
  after?: Jsonable;
}

/**
 * Journalise une action admin (création, modification, suppression...)
 * dans la table AdminAction. Ne jette jamais : une erreur d'audit ne doit
 * pas casser la requête métier. En cas d'échec, on loggue en console.
 */
export async function logAdminAction(
  session: Session | null | undefined,
  req: NextRequest | Request | null,
  input: AdminActionInput
): Promise<void> {
  try {
    const adminId =
      (session?.user as { id?: string } | undefined)?.id ||
      session?.user?.email ||
      "unknown";

    let ip: string | null = null;
    let userAgent: string | null = null;
    if (req && "headers" in req) {
      const h = req.headers as Headers;
      ip =
        h.get("x-forwarded-for")?.split(",")[0].trim() ||
        h.get("x-real-ip") ||
        null;
      userAgent = h.get("user-agent") || null;
    }

    await prisma.adminAction.create({
      data: {
        adminId,
        action: input.action,
        entity: input.entity ?? null,
        entityId: input.entityId ?? null,
        before: (input.before ?? null) as never,
        after: (input.after ?? null) as never,
        ip,
        userAgent,
      },
    });
  } catch (e) {
    console.error("[audit] logAdminAction a échoué :", e);
  }
}
