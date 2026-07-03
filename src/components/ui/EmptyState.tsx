import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-20 text-center">
      <h2 className="text-lg font-semibold text-fg">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-fg-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
