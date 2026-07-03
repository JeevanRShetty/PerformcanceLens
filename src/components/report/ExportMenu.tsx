export function ExportMenu({ reportId }: { reportId: string }) {
  return (
    <div className="flex items-center gap-2">
      <a
        href={`/api/reports/${reportId}/export?format=json`}
        download
        className="rounded-full border border-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg-elevated"
      >
        Export JSON
      </a>
      <a
        href={`/api/reports/${reportId}/export?format=pdf`}
        download
        className="rounded-full border border-border px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg-elevated"
      >
        Export PDF
      </a>
    </div>
  );
}
