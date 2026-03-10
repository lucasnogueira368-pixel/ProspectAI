import { z } from "zod";

export const searchParamsSchema = z.object({
  icp: z.string().min(1, "ICP é obrigatório"),
  service: z.string().min(1, "Serviço é obrigatório"),
  state: z.string().min(1, "Estado é obrigatório"),
  city: z.string().optional().default(""),
});

export const reportParamsSchema = z.object({
  lead: z.object({
    name: z.string(),
    address: z.string().optional().default(""),
    rating: z.number().optional(),
    userRatingCount: z.number().optional(),
    websiteUri: z.string().nullable().optional(),
    nationalPhoneNumber: z.string().nullable().optional(),
    types: z.array(z.string()).optional(),
    reviews: z
      .array(
        z.object({
          rating: z.number().optional(),
          text: z.object({ text: z.string().optional() }).optional(),
        })
      )
      .optional(),
  }),
  service: z.string().min(1),
});

const leadSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string().optional().default(""),
  city: z.string().optional().default(""),
  state: z.string().optional().default(""),
  rating: z.number().optional().default(0),
  userRatingCount: z.number().optional().default(0),
  primaryType: z.string().optional().default(""),
  nationalPhoneNumber: z.string().nullable().optional(),
  websiteUri: z.string().nullable().optional(),
  googleMapsUri: z.string().nullable().optional(),
  digitalPainScore: z.number().min(0).max(100).optional().default(0),
  aiSummary: z.string().optional().default(""),
});

export const geminiLeadsResponseSchema = z.array(leadSchema);

export type ValidatedLead = z.infer<typeof leadSchema>;
