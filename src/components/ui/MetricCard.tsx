"use client";

import { ScoreRing } from "./ScoreRing";
import type { Status } from "@/lib/reports/thresholds";

type Trend = {
  delta: number;
  description: string;
};

type Props = {
  label: string;
  fillPercent: number;
  displayValue: string;
  status: Status;
  trend?: Trend | null;
};

export function MetricCard({
  label,
  fillPercent,
  displayValue,
  status,
  trend,
}: Props) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-bg-elevated p-6 transition-colors">
      <ScoreRing
        label={label}
        fillPercent={fillPercent}
        displayValue={displayValue}
        status={status}
      />
      {trend && (
        <p
          className={`mt-3 text-xs font-medium ${
            trend.delta > 0
              ? "text-success"
              : trend.delta < 0
                ? "text-danger"
                : "text-fg-muted"
          }`}
        >
          {trend.description}
        </p>
      )}
    </div>
  );
}
