"use client";

import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";
import type { Status } from "@/lib/reports/thresholds";
import { STATUS_LABEL } from "@/lib/reports/thresholds";

const STATUS_COLOR: Record<Status, string> = {
  good: "var(--success)",
  warning: "var(--warning)",
  critical: "var(--danger)",
};

type Props = {
  /** 0-100 fill amount -- a visual indicator only; displayValue is the real number. */
  fillPercent: number;
  displayValue: string;
  status: Status;
  label: string;
  size?: number;
};

export function ScoreRing({
  fillPercent,
  displayValue,
  status,
  label,
  size = 108,
}: Props) {
  const color = STATUS_COLOR[status];
  const data = [{ value: fillPercent, fill: color }];

  return (
    <div className="flex flex-col items-center gap-3">
      <div style={{ width: size, height: size }} className="relative">
        <RadialBarChart
          width={size}
          height={size}
          innerRadius="72%"
          outerRadius="100%"
          barSize={8}
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: "var(--border)" }}
            dataKey="value"
            cornerRadius={999}
            isAnimationActive
            animationDuration={700}
          />
        </RadialBarChart>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-fg tabular-nums">
            {displayValue}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-medium text-fg">{label}</span>
        <span className="flex items-center gap-1.5 text-xs text-fg-muted">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          {STATUS_LABEL[status]}
        </span>
      </div>
    </div>
  );
}
