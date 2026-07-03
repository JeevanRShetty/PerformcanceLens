import type {
  CoreWebVitals,
  Device,
  Opportunity,
  Scores,
} from "@/types/report";

export type RecommendationInput = {
  url: string;
  device: Device;
  scores: Scores;
  metrics: CoreWebVitals;
  opportunities: Opportunity[];
};

export const SYSTEM_INSTRUCTION = `You are a senior web performance consultant reviewing a real Lighthouse/PageSpeed Insights audit for a client. You write like a staff engineer explaining findings to another engineer: specific, grounded in the actual numbers you were given, and free of generic filler.

Rules:
- Only discuss issues that are evidenced by the data provided. Never invent problems that aren't reflected in the scores, metrics, or opportunities list.
- Every recommendation must reference an actual number or audit from the input (e.g. cite the real LCP value in ms, or the real audit title) in either the cause or the estimatedImpact field.
- Do not produce vague advice like "optimize your images" with no specifics -- name the actual mechanism (e.g. "serve WebP/AVIF instead of PNG for the hero image" or "defer the render-blocking stylesheet").
- Prioritize Core Web Vitals (LCP, CLS, INP) and low category scores above minor nits.
- Return between 3 and 8 recommendations, ordered by priority (high first).
- Only include exampleCode when a short, concrete before/after snippet would genuinely help (e.g. adding loading="lazy", a <link rel="preload">, an image srcset, code-splitting a dynamic import). Omit it otherwise.`;

export function buildRecommendationPrompt(input: RecommendationInput): string {
  const { url, device, scores, metrics, opportunities } = input;

  const opportunityLines = opportunities.length
    ? opportunities
        .map(
          (o) =>
            `- ${o.title}${o.displayValue ? ` (${o.displayValue})` : ""}${
              o.description ? `: ${o.description}` : ""
            }`,
        )
        .join("\n")
    : "- No specific opportunity audits failed; base recommendations on the category scores and Core Web Vitals below.";

  return `Audit target: ${url} (${device})

Category scores (0-100):
- Performance: ${scores.performance}
- SEO: ${scores.seo}
- Accessibility: ${scores.accessibility}
- Best Practices: ${scores.bestPractices}

Core Web Vitals:
- LCP: ${metrics.lcpMs !== null ? `${Math.round(metrics.lcpMs)} ms` : "unavailable"}
- CLS: ${metrics.clsScore !== null ? metrics.clsScore.toFixed(3) : "unavailable"}
- INP: ${metrics.inpMs !== null ? `${Math.round(metrics.inpMs)} ms` : "unavailable"}
- FCP: ${metrics.fcpMs !== null ? `${Math.round(metrics.fcpMs)} ms` : "unavailable"}
- TBT: ${metrics.tbtMs !== null ? `${Math.round(metrics.tbtMs)} ms` : "unavailable"}

Failing/borderline audits (potential opportunities):
${opportunityLines}

Produce structured recommendations per the rules in your instructions.`;
}
