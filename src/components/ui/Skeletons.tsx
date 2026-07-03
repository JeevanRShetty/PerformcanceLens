function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-bg-elevated-2 ${className}`} />
  );
}

export function ScoreCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-bg-elevated p-6">
      <Shimmer className="h-[108px] w-[108px] rounded-full" />
      <Shimmer className="h-4 w-16" />
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <ScoreCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RecommendationCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-elevated p-6">
      <Shimmer className="h-4 w-1/3" />
      <Shimmer className="mt-3 h-3 w-full" />
      <Shimmer className="mt-2 h-3 w-4/5" />
    </div>
  );
}

export function ReportPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Shimmer className="h-9 w-64" />
      <Shimmer className="mt-3 h-4 w-40" />
      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ScoreCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
