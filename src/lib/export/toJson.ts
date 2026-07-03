import "server-only";
import type { ReportWithRecommendations } from "@/types/report";

export function toJsonExport(report: ReportWithRecommendations) {
  return {
    url: report.url,
    device: report.device,
    analyzedAt: report.createdAt,
    scores: report.scores,
    coreWebVitals: report.metrics,
    recommendations: report.recommendations,
  };
}
