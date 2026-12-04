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
                  ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                  : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span>{option.label}</span>
                {selected ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  showBackendHint &&
                  option.requiresBackend && (
                    <span className="rounded border border-ph-border bg-ph-surface px-1.5 py-0.5 font-mono text-[10px] font-normal text-ph-muted">
                      + Express
                    </span>
                  )
                )}
              </span>
              <span
                className={`mt-0.5 block text-xs ${
                  selected ? "text-ph-on-primary/80" : "text-ph-muted"
                }`}
              >
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
