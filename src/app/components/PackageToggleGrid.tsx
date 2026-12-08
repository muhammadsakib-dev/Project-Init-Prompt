"use client";

import { useId } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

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
  const baseId = useId();

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((item) => {
        const active = selectedIds.includes(item.id);
        const checkboxId = `${baseId}-${item.id}`;
        return (
          <label
            key={item.id}
            htmlFor={checkboxId}
            className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-150 ${
              active
                ? "border-primary bg-accent/75"
                : "border-border/80 bg-card/65 hover:border-ph-border-strong hover:bg-muted/60"
            }`}
          >
            <Checkbox
              id={checkboxId}
              checked={active}
              onCheckedChange={() => onToggle(item.id, Boolean(item.extra))}
              className="mt-0.5"
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-medium text-foreground">
                  {item.label}
                </span>
                {showBackendHint && item.extra && !active && (
                  <Badge
                    variant="outline"
                    className="h-4 rounded px-1.5 font-mono text-[10px] border-ph-warning-border/50 bg-ph-warning-soft text-ph-warning-text"
                  >
                    +API
                  </Badge>
                )}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {item.description}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
