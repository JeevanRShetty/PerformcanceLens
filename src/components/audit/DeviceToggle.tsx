"use client";

import type { Device } from "@/types/report";

type Props = {
  value: Device;
  onChange: (device: Device) => void;
};

const OPTIONS: { value: Device; label: string }[] = [
  { value: "mobile", label: "Mobile" },
  { value: "desktop", label: "Desktop" },
];

export function DeviceToggle({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Device"
      className="inline-flex rounded-full border border-border bg-bg-elevated p-1"
    >
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selected
                ? "bg-accent text-accent-fg"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
