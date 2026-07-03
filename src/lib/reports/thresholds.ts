export type Status = "good" | "warning" | "critical";

export type MetricKey = "lcpMs" | "clsScore" | "inpMs" | "fcpMs" | "tbtMs";

type MetricThreshold = {
  label: string;
  unit: "ms" | "score";
  good: number;
  poor: number;
  format: (value: number) => string;
};

// Standard Lighthouse/CrUX thresholds -- "good" at/below, "poor" at/above,
// linear interpolation for "needs improvement" in between.
export const METRIC_THRESHOLDS: Record<MetricKey, MetricThreshold> = {
  lcpMs: {
    label: "LCP",
    unit: "ms",
    good: 2500,
    poor: 4000,
    format: (v) => `${(v / 1000).toFixed(1)}s`,
  },
  clsScore: {
    label: "CLS",
    unit: "score",
    good: 0.1,
    poor: 0.25,
    format: (v) => v.toFixed(3),
  },
  inpMs: {
    label: "INP",
    unit: "ms",
    good: 200,
    poor: 500,
    format: (v) => `${Math.round(v)}ms`,
  },
  fcpMs: {
    label: "FCP",
    unit: "ms",
    good: 1800,
    poor: 3000,
    format: (v) => `${(v / 1000).toFixed(1)}s`,
  },
  tbtMs: {
    label: "TBT",
    unit: "ms",
    good: 200,
    poor: 600,
    format: (v) => `${Math.round(v)}ms`,
  },
};

export function getScoreStatus(score: number): Status {
  if (score >= 90) return "good";
  if (score >= 50) return "warning";
  return "critical";
}

export function getMetricStatus(key: MetricKey, value: number): Status {
  const { good, poor } = METRIC_THRESHOLDS[key];
  if (value <= good) return "good";
  if (value >= poor) return "critical";
  return "warning";
}

/** 0-100 visual fill for a ring/meter -- purely for the fill, never the sole conveyor of meaning. */
export function getMetricGoodness(key: MetricKey, value: number): number {
  const { good, poor } = METRIC_THRESHOLDS[key];
  if (value <= good) return 100;
  if (value >= poor) return 0;
  return Math.round((100 * (poor - value)) / (poor - good));
}

export const STATUS_LABEL: Record<Status, string> = {
  good: "Good",
  warning: "Needs improvement",
  critical: "Poor",
};
