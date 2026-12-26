import * as webpush from "web-push";
import { prisma } from "./prisma";
import { isAllowedAdminEmail } from "./auth";
import { CONTACT_EMAIL } from "./contact";

const KEY = "vapid";

/** Paire de clés des notifications : créée une seule fois, puis relue dans la base. */
async function vapidKeys(): Promise<{ publicKey: string; privateKey: string }> {
  const found = await prisma.appSecret.findUnique({ where: { key: KEY } });
  if (found) return JSON.parse(found.value);
  // Si deux requêtes arrivent ensemble, la première écrite l'emporte pour tout le monde.
  await prisma.appSecret.createMany({ data: [{ key: KEY, value: JSON.stringify(webpush.generateVAPIDKeys()) }], skipDuplicates: true });
  return JSON.parse((await prisma.appSecret.findUniqueOrThrow({ where: { key: KEY } })).value);
}

export async function pushPublicKey() {
  return (await vapidKeys()).publicKey;
}

export interface PushMessage { title: string; body: string; url: string; tag?: string }

/** Prévient tous les téléphones inscrits. Ne lève jamais d'erreur : la demande est déjà enregistrée. */
export async function notifyAdmins(message: PushMessage, onlyEndpoint?: string): Promise<number> {
  try {
    const subs = (await prisma.pushSubscription.findMany({ where: onlyEndpoint ? { endpoint: onlyEndpoint } : {} }))
      .filter((s) => isAllowedAdminEmail(s.adminEmail));
    if (!subs.length) return 0;
    const keys = await vapidKeys();
    const results = await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            JSON.stringify(message),
            { TTL: 24 * 3600, urgency: "high", timeout: 6000, vapidDetails: { subject: `mailto:${CONTACT_EMAIL}`, ...keys } }
          );
          return true;
        } catch (error) {
          const code = (error as { statusCode?: number }).statusCode;
          // 404 ou 410 : application désinstallée ou autorisation retirée.
          if (code === 404 || code === 410) await prisma.pushSubscription.deleteMany({ where: { id: s.id } });
          else console.error("[notification] envoi impossible :", code ?? error);
          return false;
        }
      })
    );
    return results.filter(Boolean).length;
  } catch (error) {
    console.error("[notification]", error);
    return 0;
  }
}
