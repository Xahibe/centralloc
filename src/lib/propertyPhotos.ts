import { prisma } from "./prisma";
import { cloudinary } from "./cloudinary";

/** Ajoute les photos à la suite des existantes. Renvoie le nombre de photos qui n'ont pas pu être envoyées. */
export async function addPhotos(propertyId: string, files: File[]): Promise<number> {
  const last = await prisma.photo.findFirst({ where: { propertyId }, orderBy: { order: "desc" }, select: { order: true } });
  let order = (last?.order ?? -1) + 1;
  let failed = 0;
  for (const photo of files) {
    if (!photo?.size) continue;
    try {
      const base64 = `data:${photo.type};base64,${Buffer.from(await photo.arrayBuffer()).toString("base64")}`;
      const result = await cloudinary.uploader.upload(base64, { folder: "centraloc" });
      await prisma.photo.create({ data: { propertyId, url: result.secure_url, order } });
      order++;
    } catch (error) {
      console.error("Photo non envoyée :", error);
      failed++;
    }
  }
  return failed;
}
