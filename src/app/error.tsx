"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <EmptyState
        title="Something went wrong"
        description="This was a temporary error on our end, not with the site you're analyzing. Try again."
        action={
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-fg"
          >
            Try again
          </button>
        }
      />
    </div>
  );
}
