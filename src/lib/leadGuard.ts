import { prisma } from "./prisma";

/**
 * Freins contre les robots. Le compteur par adresse IP vit dans la mémoire du serveur :
 * il se vide au redémarrage et rien n'est enregistré. Les autres limites lisent la base.
 */
const WINDOW = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

export function tooManyFromIp(ip: string, max = 5): boolean {
  const now = Date.now();
  if (hits.size > 2000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

export async function tooManyLeads(email: string, phone: string): Promise<boolean> {
  const hour = { gte: new Date(Date.now() - 60 * 60 * 1000) };
  const same = [email && { clientEmail: { equals: email, mode: "insensitive" as const } }, phone && { clientPhone: phone }].filter(Boolean) as object[];
  const [mine, all] = await Promise.all([
    same.length ? prisma.lead.count({ where: { createdAt: hour, OR: same } }) : 0,
    prisma.lead.count({ where: { createdAt: hour } }),
  ]);
  return mine >= 3 || all >= 40;
}
