"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  hint: string;
  requiresBackend?: boolean;
}

interface ChoiceOptionGridProps<T extends string> {
  legend: string;
  options: ChoiceOption<T>[];
  selectedValue: T;
  showBackendHint?: boolean;
  columns?: 2 | 3;
  onSelect: (value: T, requiresBackend: boolean) => void;
}

export function ChoiceOptionGrid<T extends string>({
  legend,
  options,
  selectedValue,
  showBackendHint = false,
  columns = 2,
  onSelect,
}: ChoiceOptionGridProps<T>) {
  const gridCols = columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {legend}
      </legend>
      <div className={`grid grid-cols-1 gap-2 ${gridCols}`}>
        {options.map((option) => {
          const selected = selectedValue === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onSelect(option.value, Boolean(option.requiresBackend))
              }
              className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                selected
                  ? "border-primary bg-accent/75"
                  : "border-border/80 bg-card/65 hover:border-ph-border-strong hover:bg-muted/60"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-sm font-medium text-foreground">
                <span className="truncate">{option.label}</span>
                {selected ? (
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-2.5" aria-hidden="true" />
                  </span>
                ) : (
                  showBackendHint &&
                  option.requiresBackend && (
                    <Badge
                      variant="outline"
                      className="h-4 shrink-0 rounded px-1.5 font-mono text-[10px] border-ph-warning-border/50 bg-ph-warning-soft text-ph-warning-text"
                    >
                      +API
                    </Badge>
                  )
                )}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
