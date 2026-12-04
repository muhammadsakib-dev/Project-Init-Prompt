"use client";

import { Check } from "lucide-react";

export interface ToggleGridItem<T extends string = string> {
  id: T;
  label: string;
  description: string;
  extra?: boolean;
}

interface PackageToggleGridProps<T extends string> {
  items: ToggleGridItem<T>[];
  selectedIds: T[];
  showBackendHint?: boolean;
  onToggle: (id: T, extra: boolean) => void;
}

export function PackageToggleGrid<T extends string>({
  items,
  selectedIds,
  showBackendHint = false,
  onToggle,
}: PackageToggleGridProps<T>) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((item) => {
        const active = selectedIds.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(item.id, Boolean(item.extra))}
            className={`flex min-h-[44px] items-start gap-2.5 rounded-lg border p-3 text-left transition-colors duration-150 ${
              active
                ? "border-ph-border-strong bg-ph-subtle"
                : "border-ph-border bg-ph-bg hover:border-ph-border-strong"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                active
                  ? "border-ph-primary bg-ph-primary text-ph-on-primary"
                  : "border-ph-border bg-ph-surface"
              }`}
            >
              {active && <Check className="h-3 w-3" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-semibold text-ph-text">
                  {item.label}
                </span>
                {showBackendHint && item.extra && !active && (
                  <span className="rounded border border-ph-border bg-ph-surface px-1.5 py-0.5 font-mono text-[10px] text-ph-muted">
                    + Express
                  </span>
                )}
              </span>
              <span className="block text-xs text-ph-muted">
                {item.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
