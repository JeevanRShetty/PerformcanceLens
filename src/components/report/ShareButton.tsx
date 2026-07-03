"use client";

import { useState } from "react";

export function ShareButton({ reportId }: { reportId: string }) {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    const url = `${window.location.origin}/report/${reportId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-full border border-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg-elevated"
    >
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
