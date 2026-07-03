import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <EmptyState
        title="We couldn't find that report"
        description="It may have been deleted, or the link might be incorrect. Try running a new audit instead."
        action={
          <Link
            href="/"
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-fg"
          >
            Run a new audit
          </Link>
        }
      />
    </div>
  );
}
