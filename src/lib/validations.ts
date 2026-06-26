import { z } from "zod";

export const leadSchema = z.object({
  propertyId: z.string().min(1, "Propriété requise"),
  agencyId: z.string().min(1, "Agence requise"),
  clientName: z.string().min(2, "Nom trop court"),
  clientEmail: z.string().email("Email invalide"),
  clientPhone: z.string().optional(),
  desiredDates: z.string().optional(),
  message: z.string().optional(),
});

export type LeadFormData = z.infer<typeof leadSchema>;

export const propertySchema = z.object({
  agencyId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(10),
  type: z.enum(["APARTMENT", "HOUSE", "HOTEL_ROOM", "VILLA"]),
  location: z.string().min(1),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  area: z.number().int().positive().optional(),
  bedrooms: z.number().int().positive().optional(),
  bathrooms: z.number().int().positive().optional(),
  amenities: z.array(z.string()).default([]),
  pricePerNight: z.number().positive().optional(),
  pricePerMonth: z.number().positive(),
  sanitaryScore: z.number().int().min(1).max(5).default(3),
  sanitaryComment: z.string().optional(),
  sanitaryControlDate: z.string().optional(),
  published: z.boolean().default(false),
});