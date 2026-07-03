import { z } from "zod";

// We only validate the subset of the PageSpeed Insights v5 response we
// actually consume. The real payload is much larger (hundreds of audits);
// staying narrow here means a Google-side schema addition never breaks us,
// while a change to a field we depend on fails loudly instead of producing
// silent `undefined` reads in the UI.
const categorySchema = z.object({
  score: z.number().nullable(),
});

const auditSchema = z.object({
  numericValue: z.number().nullable().optional(),
  displayValue: z.string().optional(),
  score: z.number().nullable().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
});

export const pageSpeedResponseSchema = z.object({
  lighthouseResult: z.object({
    categories: z.object({
      performance: categorySchema,
      seo: categorySchema,
      accessibility: categorySchema,
      "best-practices": categorySchema,
    }),
    audits: z.record(z.string(), auditSchema),
  }),
});

export type PageSpeedResponse = z.infer<typeof pageSpeedResponseSchema>;

export const auditRequestSchema = z.object({
  url: z.string().url("Enter a valid URL, including https://"),
  device: z.enum(["mobile", "desktop"]),
});

export type AuditRequest = z.infer<typeof auditRequestSchema>;

// The audits whose `id` we surface to the AI as "opportunities" when their
// score indicates a real problem (score < 0.9). Kept as a constant so the
// prompt builder and the transform step agree on what counts as an issue.
export const OPPORTUNITY_AUDIT_IDS = [
  "render-blocking-resources",
  "unused-css-rules",
  "unused-javascript",
  "modern-image-formats",
  "offscreen-images",
  "unminified-css",
  "unminified-javascript",
  "efficient-animated-content",
  "duplicated-javascript",
  "legacy-javascript",
  "total-byte-weight",
  "uses-text-compression",
  "uses-responsive-images",
  "font-display",
  "third-party-summary",
  "largest-contentful-paint-element",
  "layout-shift-elements",
  "long-tasks",
  "non-composited-animations",
] as const;
