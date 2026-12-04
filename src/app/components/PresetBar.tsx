"use client";

import { Check, RotateCcw, Zap } from "lucide-react";
import {
  CUSTOMIZE_PRESETS,
  findMatchingPresetId,
} from "@/data/customize-presets";
import type { CustomizeSelections } from "@/types";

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
      className="space-y-3 rounded-xl border border-ph-border bg-ph-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Zap className="h-4 w-4 text-ph-text" aria-hidden="true" />
          <h2
            id="instant-templates-heading"
            className="text-base font-semibold text-ph-text"
          >
            Instant Templates (1-Click Setup)
          </h2>
          <span className="rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs text-ph-muted">
            {activePreset ? `Active: ${activePreset.label}` : "Custom Stack"}
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ph-border bg-ph-bg px-3 text-xs font-medium text-ph-text transition-colors duration-150 hover:border-ph-border-strong"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {CUSTOMIZE_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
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
                  ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                  : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong hover:bg-ph-subtle"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    active
                      ? "bg-ph-on-primary/15 text-ph-on-primary"
                      : "border border-ph-border bg-ph-surface text-ph-muted"
                  }`}
                >
                  {preset.order}
                </span>
                {active && (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </div>
              <div>
                <span className="block text-sm font-semibold leading-snug">
                  {preset.label}
                </span>
                <span
                  className={`mt-1 block text-xs leading-relaxed ${
                    active ? "text-ph-on-primary/80" : "text-ph-muted"
                  }`}
                >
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
