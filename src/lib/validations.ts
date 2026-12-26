import { z } from "zod";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide").optional().or(z.literal(""));
/** Jour courant (UTC), avec un jour de marge pour les fuseaux horaires. */
const notPast = (d?: string) => !d || d >= new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10);

export const leadSchema = z
  .object({
    propertyId: z.string().min(1, "Bien requis").max(60),
    clientName: z.string().trim().min(2, "Indiquez votre nom.").max(80, "Nom trop long.").refine((n) => !/https?:|www\.|[<>]/i.test(n), "Nom invalide."),
    clientEmail: z.string().trim().max(120).email("Adresse e-mail invalide.").optional().or(z.literal("")),
    clientPhone: z.string().trim().max(30).regex(/^\+?[\d\s().-]{6,}$/, "Numéro de téléphone invalide.").optional().or(z.literal("")),
    checkIn: day,
    checkOut: day,
    message: z.string().trim().max(2000, "Message trop long (2000 caractères au plus).").optional(),
  })
  .refine((d) => d.clientEmail || d.clientPhone, "Indiquez un e-mail ou un téléphone.")
  .refine((d) => notPast(d.checkIn) && notPast(d.checkOut), "Ces dates sont déjà passées.")
  .refine((d) => !d.checkIn || !d.checkOut || d.checkOut > d.checkIn, "La date de départ doit suivre la date d’arrivée.");

export const reviewSchema = z.object({
  leadId: z.string().min(1).max(60),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000, "Commentaire trop long.").optional(),
});

export type LeadFormData = z.infer<typeof leadSchema>;

// Schéma pour la création/modification d'un bien (admin)
export const propertySchema = z.object({
  agencyId: z.string().min(1, "Agence requise"),
  title: z.string().min(3, "Titre trop court"),
  description: z.string().min(10, "Description trop courte"),
  type: z.enum(["APARTMENT", "HOUSE", "HOTEL_ROOM", "VILLA"]),
  location: z.string().min(1, "Localisation requise"),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  area: z.number().int().positive().optional(),
  bedrooms: z.number().int().positive().optional(),
  bathrooms: z.number().int().positive().optional(),
  amenities: z.array(z.string()).default([]),
  pricePerNight: z.number().positive().optional(),
  pricePerMonth: z.number().positive("Prix mensuel invalide").optional(),
  depositMonths: z.number().int().min(0).max(24).optional(),
  advanceMonths: z.number().int().min(0).max(24).optional(),
  agencyFee: z.number().min(0).optional(),
  sanitaryScore: z.number().int().min(1).max(5).default(3),
  sanitaryComment: z.string().optional(),
  sanitaryControlDate: z.string().optional(),
  published: z.boolean().default(false),
});

export type PropertyFormData = z.infer<typeof propertySchema>;