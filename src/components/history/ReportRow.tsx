"use client";

import Link from "next/link";
import { getScoreStatus } from "@/lib/reports/thresholds";
import { useFavorite } from "@/hooks/useFavorite";
import { useDeleteReport } from "@/hooks/useDeleteReport";
import { StarIcon, TrashIcon } from "@/components/ui/icons";
import type { Report } from "@/types/report";

const STATUS_COLOR = {
  good: "var(--success)",
  warning: "var(--warning)",
  critical: "var(--danger)",
} as const;

function ScorePill({ label, score }: { label: string; score: number }) {
  const status = getScoreStatus(score);
  return (
    <span className="flex items-center gap-1.5 text-xs text-fg-muted">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: STATUS_COLOR[status] }}
      />
      {label} {score}
    </span>
  );
}

export function ReportRow({ report }: { report: Report }) {
  const favorite = useFavorite();
  const deleteReport = useDeleteReport();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-bg-elevated p-5">
      <div className="min-w-0 flex-1">
        <Link
          href={`/report/${report.id}`}
          className="truncate text-base font-medium text-fg hover:text-accent"
        >
          {report.url}
        </Link>
        <p className="mt-1 text-xs text-fg-muted">
          {report.device === "mobile" ? "Mobile" : "Desktop"} ·{" "}
          {new Date(report.createdAt).toLocaleString()}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <ScorePill label="Perf" score={report.scores.performance} />
          <ScorePill label="SEO" score={report.scores.seo} />
          <ScorePill label="A11y" score={report.scores.accessibility} />
          <ScorePill label="BP" score={report.scores.bestPractices} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={report.isFavorite}
          aria-label={
            report.isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          onClick={() =>
            favorite.mutate({
              reportId: report.id,
              favorite: !report.isFavorite,
            })
          }
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-bg-elevated-2"
        >
          <StarIcon
            fill={report.isFavorite ? "var(--warning)" : "none"}
            stroke={report.isFavorite ? "var(--warning)" : "currentColor"}
          />
        </button>
        <button
          type="button"
          aria-label="Delete report"
          onClick={() => deleteReport.mutate(report.id)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-danger hover:text-danger"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
