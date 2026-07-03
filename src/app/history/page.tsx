"use client";

import Link from "next/link";
import { useState } from "react";
import { useReports } from "@/hooks/useReports";
import { ReportRow } from "@/components/history/ReportRow";
import { EmptyState } from "@/components/ui/EmptyState";

export default function HistoryPage() {
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useReports(favoriteOnly);

  const reports = data?.pages.flatMap((page) => page.reports) ?? [];

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-fg">History</h1>

        <div
          role="radiogroup"
          aria-label="Filter"
          className="inline-flex rounded-full border border-border bg-bg-elevated p-1"
        >
          {[
            { value: false, label: "All" },
            { value: true, label: "Favorites" },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={favoriteOnly === option.value}
              onClick={() => setFavoriteOnly(option.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                favoriteOnly === option.value
                  ? "bg-accent text-accent-fg"
                  : "text-fg-muted hover:text-fg"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {isLoading && <p className="text-sm text-fg-muted">Loading history…</p>}

        {!isLoading && reports.length === 0 && (
          <EmptyState
            title={favoriteOnly ? "No favorites yet" : "No audits yet"}
            description="Run your first audit to start building a history of reports."
            action={
              <Link
                href="/"
                className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-fg"
              >
                Run an audit
              </Link>
            }
          />
        )}

        {reports.map((report) => (
          <ReportRow key={report.id} report={report} />
        ))}

        {hasNextPage && (
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="w-full rounded-full border border-border py-3 text-sm font-medium text-fg-muted transition-colors hover:text-fg disabled:opacity-60"
          >
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        )}
      </div>
    </div>
  );
}
