"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import axios from "axios";
import { useAudit } from "@/hooks/useAudit";
import type { Device } from "@/types/report";
import { DeviceToggle } from "./DeviceToggle";

function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error;
    if (typeof message === "string") return message;
  }
  return "Something went wrong while running the audit. Please try again.";
}

export function UrlForm() {
  const [url, setUrl] = useState("");
  const [device, setDevice] = useState<Device>("mobile");
  const router = useRouter();
  const audit = useAudit();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!url.trim()) return;

    audit.mutate(
      { url: url.trim(), device },
      {
        onSuccess: (report) => {
          router.push(`/report/${report.id}`);
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="rounded-3xl border border-border bg-bg-elevated p-6 shadow-[var(--shadow-elevated)]">
        <div className="flex flex-col gap-4 sm:flex-row">
          <label htmlFor="audit-url" className="sr-only">
            Website URL
          </label>
          <input
            id="audit-url"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-14 flex-1 rounded-2xl border border-border bg-bg px-5 text-fg outline-none transition-colors placeholder:text-fg-muted focus:border-accent"
          />

          <motion.button
            type="submit"
            disabled={audit.isPending || !url.trim()}
            whileTap={{ scale: 0.97 }}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-8 font-semibold text-accent-fg transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            {audit.isPending ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-accent-fg/30 border-t-accent-fg"
                />
                Analyzing…
              </>
            ) : (
              "Analyze"
            )}
          </motion.button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <DeviceToggle value={device} onChange={setDevice} />
          <p className="hidden text-xs text-fg-muted sm:block">
            Full Lighthouse audits usually take 20-40 seconds.
          </p>
        </div>
      </div>

      {audit.isError && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {extractErrorMessage(audit.error)}
        </p>
      )}
    </form>
  );
}
