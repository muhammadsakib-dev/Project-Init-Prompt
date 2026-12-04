"use client";

import { Check } from "lucide-react";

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
  onSelect: (value: T, requiresBackend: boolean) => void;
}

export function ChoiceOptionGrid<T extends string>({
  legend,
  options,
  selectedValue,
  showBackendHint = false,
  onSelect,
}: ChoiceOptionGridProps<T>) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ph-text">{legend}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
              className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors duration-150 ${
                selected
                  ? "border-ph-primary bg-ph-accent-soft ring-1 ring-ph-primary/20"
                  : "border-ph-border bg-ph-bg hover:border-ph-border-strong hover:bg-ph-subtle"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-ph-text">
                <span>{option.label}</span>
                {selected ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ph-primary text-ph-on-primary">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  showBackendHint &&
                  option.requiresBackend && (
                    <span className="rounded-md border border-ph-warning-border/50 bg-ph-warning-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-ph-warning-text">
                      + Express
                    </span>
                  )
                )}
              </span>
              <span className="mt-0.5 block text-xs text-ph-muted">
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
