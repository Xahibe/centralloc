import { z } from "zod";

export const leadSchema = z.object({
  propertyId: z.string().min(1, "Propriété requise"),
  agencyId: z.string().min(1, "Agence requise"),
  clientName: z.string().min(2, "Nom trop court"),
  clientEmail: z.string().email("Email invalide").optional().or(z.literal("")),
  clientPhone: z.string().optional(),
  desiredDates: z.string().optional(),
  message: z.string().optional(),
});

export type LeadFormData = z.infer<typeof leadSchema>;