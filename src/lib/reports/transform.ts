import type {
  Report as PrismaReport,
  Recommendation as PrismaRecommendation,
} from "@prisma/client";
import type { PageSpeedResponse } from "@/lib/pagespeed/schema";
import { OPPORTUNITY_AUDIT_IDS } from "@/lib/pagespeed/schema";
import type {
  NormalizedAudit,
  Opportunity,
  Recommendation,
  Report,
  ReportWithRecommendations,
} from "@/types/report";

function toScore(score: number | null): number {
  return Math.round((score ?? 0) * 100);
}

/** Converts a raw PageSpeed Insights payload into the shape we persist/render. */
export function normalizeAudit(psi: PageSpeedResponse): NormalizedAudit {
  const { categories, audits } = psi.lighthouseResult;

  const opportunities: Opportunity[] = OPPORTUNITY_AUDIT_IDS.filter((id) => {
    const audit = audits[id];
    return (
      audit &&
      audit.score !== null &&
      audit.score !== undefined &&
      audit.score < 0.9
    );
  }).map((id) => {
    const audit = audits[id];
    return {
      id,
      title: audit.title ?? id,
      description: audit.description,
      displayValue: audit.displayValue,
    };
  });

  return {
    scores: {
      performance: toScore(categories.performance.score),
      seo: toScore(categories.seo.score),
      accessibility: toScore(categories.accessibility.score),
      bestPractices: toScore(categories["best-practices"].score),
    },
    metrics: {
      lcpMs: audits["largest-contentful-paint"]?.numericValue ?? null,
      clsScore: audits["cumulative-layout-shift"]?.numericValue ?? null,
      inpMs:
        audits["interaction-to-next-paint"]?.numericValue ??
        audits["interactive"]?.numericValue ??
        null,
      fcpMs: audits["first-contentful-paint"]?.numericValue ?? null,
      tbtMs: audits["total-blocking-time"]?.numericValue ?? null,
    },
    opportunities,
  };
}

export function serializeReport(row: PrismaReport): Report {
  return {
    id: row.id,
    url: row.url,
    device: row.device,
    scores: {
      performance: row.performanceScore,
      seo: row.seoScore,
      accessibility: row.accessibilityScore,
      bestPractices: row.bestPracticesScore,
    },
    metrics: {
      lcpMs: row.lcpMs,
      clsScore: row.clsScore,
      inpMs: row.inpMs,
      fcpMs: row.fcpMs,
      tbtMs: row.tbtMs,
    },
    isFavorite: row.isFavorite,
    createdAt: row.createdAt.toISOString(),
  };
}

function serializeRecommendation(row: PrismaRecommendation): Recommendation {
  return {
    id: row.id,
    category: row.category as Recommendation["category"],
    title: row.title,
    cause: row.cause,
    fix: row.fix,
    estimatedImpact: row.estimatedImpact,
    priority: row.priority,
    exampleCode: row.exampleCode,
  };
}

export function serializeReportWithRecommendations(
  row: PrismaReport & { recommendations: PrismaRecommendation[] },
): ReportWithRecommendations {
  return {
    ...serializeReport(row),
    recommendations: row.recommendations.map(serializeRecommendation),
  };
}
