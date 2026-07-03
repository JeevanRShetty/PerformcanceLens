import { z } from "zod";

export const recommendationItemSchema = z.object({
  category: z.enum(["performance", "seo", "accessibility", "best-practices"]),
  title: z.string().min(1),
  cause: z.string().min(1),
  fix: z.string().min(1),
  estimatedImpact: z.string().min(1),
  priority: z.enum(["low", "medium", "high"]),
  exampleCode: z.string().optional(),
});

export const recommendationListSchema = z
  .array(recommendationItemSchema)
  .min(1)
  .max(8);

export type RecommendationItem = z.infer<typeof recommendationItemSchema>;
