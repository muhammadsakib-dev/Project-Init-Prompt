"use client";

import { Check, RotateCcw, Zap } from "lucide-react";
import {
  CUSTOMIZE_PRESETS,
  findMatchingPresetId,
} from "@/data/customize-presets";
import type { CustomizeSelections } from "@/types";

const PRESET_ORDER_COLORS: Record<string, string> = {
  "01": "border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
  "02": "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  "03": "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300",
  "04": "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  "05": "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

interface PresetBarProps {
  selections: CustomizeSelections;
  onApplyPreset: (presetSelections: CustomizeSelections) => void;
  onReset: () => void;
}

export function PresetBar({
  selections,
  onApplyPreset,
  onReset,
}: PresetBarProps) {
  const activePresetId = findMatchingPresetId(selections);
  const activePreset = CUSTOMIZE_PRESETS.find((p) => p.id === activePresetId);

  return (
    <section
      id="instant-templates"
      aria-labelledby="instant-templates-heading"
      className="space-y-3 rounded-xl border border-ph-border bg-ph-surface p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ph-accent-soft text-ph-primary">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2
            id="instant-templates-heading"
            className="text-base font-semibold text-ph-text"
          >
            Instant Templates (1-Click Setup)
          </h2>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${
              activePreset
                ? "border-ph-accent-border/40 bg-ph-accent-soft text-ph-accent-text"
                : "border-ph-warning-border/50 bg-ph-warning-soft text-ph-warning-text"
            }`}
          >
            {activePreset ? `Active: ${activePreset.label}` : "Custom Stack"}
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ph-border bg-ph-bg px-3 text-xs font-medium text-ph-text transition-colors duration-150 hover:border-ph-border-strong hover:bg-ph-subtle"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {CUSTOMIZE_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          const orderTone =
            PRESET_ORDER_COLORS[preset.order] ??
            "border-ph-border bg-ph-surface text-ph-muted";
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onApplyPreset({
                  ...preset.selections,
                  uiLibrary: selections.uiLibrary,
                })
              }
              className={`flex min-h-[44px] flex-col justify-between gap-2 rounded-lg border p-3 text-left transition-colors duration-150 ${
                active
                  ? "border-ph-primary bg-ph-accent-soft ring-1 ring-ph-primary/25"
                  : "border-ph-border bg-ph-bg hover:border-ph-border-strong hover:bg-ph-subtle"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    active
                      ? "border-ph-primary bg-ph-primary text-ph-on-primary"
                      : orderTone
                  }`}
                >
                  {preset.order}
                </span>
                {active && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ph-primary text-ph-on-primary">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div>
                <span className="block text-sm font-semibold leading-snug text-ph-text">
                  {preset.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-ph-muted">
                  {preset.whenToUse}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
