"use client";

import { MetricCard } from "@/components/ui/MetricCard";
import { getScoreStatus } from "@/lib/reports/thresholds";
import type { Scores } from "@/types/report";

type Trends = Partial<Record<keyof Scores, number>>;

const CATEGORY_LABELS: Record<keyof Scores, string> = {
  performance: "Performance",
  seo: "SEO",
  accessibility: "Accessibility",
  bestPractices: "Best Practices",
};

function trendDescription(delta: number | undefined) {
  if (delta === undefined) return null;
  if (delta === 0) return { delta, description: "No change vs. last audit" };
  const sign = delta > 0 ? "+" : "";
  return { delta, description: `${sign}${delta} vs. last audit` };
}

export function ScoreOverview({
  scores,
  trends,
}: {
  scores: Scores;
  trends?: Trends;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {(Object.keys(CATEGORY_LABELS) as (keyof Scores)[]).map((key) => (
        <MetricCard
          key={key}
          label={CATEGORY_LABELS[key]}
          fillPercent={scores[key]}
          displayValue={String(scores[key])}
          status={getScoreStatus(scores[key])}
          trend={trendDescription(trends?.[key])}
        />
      ))}
    </div>
  );
}
