"use client";

import { motion } from "framer-motion";
import { useRecommendations } from "@/hooks/useRecommendations";
import { RecommendationCardSkeleton } from "@/components/ui/Skeletons";
import type { Recommendation } from "@/types/report";

const PRIORITY_STYLE: Record<
  Recommendation["priority"],
  { bg: string; fg: string; label: string }
> = {
  high: { bg: "var(--danger-bg)", fg: "var(--danger)", label: "High priority" },
  medium: {
    bg: "var(--warning-bg)",
    fg: "var(--warning)",
    label: "Medium priority",
  },
  low: { bg: "var(--success-bg)", fg: "var(--success)", label: "Low priority" },
};

const PRIORITY_ORDER: Recommendation["priority"][] = ["high", "medium", "low"];

function PriorityBadge({ priority }: { priority: Recommendation["priority"] }) {
  const style = PRIORITY_STYLE[priority];
  return (
    <span
      className="rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: style.bg, color: style.fg }}
    >
      {style.label}
    </span>
  );
}

function RecommendationCard({
  rec,
  index,
}: {
  rec: Recommendation;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="rounded-2xl border border-border bg-bg-elevated p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-fg">{rec.title}</h3>
        <PriorityBadge priority={rec.priority} />
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="font-medium text-fg-muted">
            Why it&rsquo;s happening
          </dt>
          <dd className="mt-1 text-fg">{rec.cause}</dd>
        </div>
        <div>
          <dt className="font-medium text-fg-muted">How to fix it</dt>
          <dd className="mt-1 text-fg">{rec.fix}</dd>
        </div>
        <div>
          <dt className="font-medium text-fg-muted">Estimated impact</dt>
          <dd className="mt-1 text-fg">{rec.estimatedImpact}</dd>
        </div>
      </dl>

      {rec.exampleCode && (
        <pre className="mt-4 overflow-x-auto rounded-xl bg-bg-elevated-2 p-4 text-xs text-fg">
          <code>{rec.exampleCode}</code>
        </pre>
      )}
    </motion.div>
  );
}

export function RecommendationsList({
  reportId,
  initial,
}: {
  reportId: string;
  initial: Recommendation[];
}) {
  const { data, isLoading, isError, retry } = useRecommendations(
    reportId,
    initial,
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <RecommendationCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-8 text-center">
        <p className="text-sm text-fg-muted">
          AI recommendations are unavailable right now.
        </p>
        <button
          type="button"
          onClick={() => retry.mutate()}
          disabled={retry.isPending}
          className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg-elevated disabled:opacity-60"
        >
          {retry.isPending ? "Retrying…" : "Retry"}
        </button>
      </div>
    );
  }

  const sorted = [...data].sort(
    (a, b) =>
      PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority),
  );

  return (
    <div className="space-y-4">
      {sorted.map((rec, i) => (
        <RecommendationCard key={rec.id} rec={rec} index={i} />
      ))}
    </div>
  );
}
