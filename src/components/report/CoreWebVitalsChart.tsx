"use client";

import { MetricCard } from "@/components/ui/MetricCard";
import {
  METRIC_THRESHOLDS,
  getMetricGoodness,
  getMetricStatus,
  STATUS_LABEL,
  type MetricKey,
  type Status,
} from "@/lib/reports/thresholds";
import type { CoreWebVitals } from "@/types/report";

const STATUS_COLOR_VAR: Record<Status, string> = {
  good: "var(--success)",
  warning: "var(--warning)",
  critical: "var(--danger)",
};

const METRIC_ORDER: MetricKey[] = [
  "lcpMs",
  "clsScore",
  "inpMs",
  "fcpMs",
  "tbtMs",
];

export function CoreWebVitalsChart({ metrics }: { metrics: CoreWebVitals }) {
  const available = METRIC_ORDER.filter((key) => metrics[key] !== null);

  if (available.length === 0) {
    return (
      <p className="text-sm text-fg-muted">
        Core Web Vitals were not available for this audit.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-fg-muted">
        {(Object.keys(STATUS_LABEL) as Status[]).map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: STATUS_COLOR_VAR[status] }}
            />
            {STATUS_LABEL[status]}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {available.map((key) => {
          const value = metrics[key] as number;
          const threshold = METRIC_THRESHOLDS[key];
          return (
            <MetricCard
              key={key}
              label={threshold.label}
              fillPercent={getMetricGoodness(key, value)}
              displayValue={threshold.format(value)}
              status={getMetricStatus(key, value)}
            />
          );
        })}
      </div>
    </div>
  );
}
