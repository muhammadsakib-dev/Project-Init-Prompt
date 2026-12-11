"use client";

import { Sparkles } from "lucide-react";
import { BUILTIN_TEMPLATES, QUICK_PRESET_IDS } from "@/registry";
import type { ProjectSetupConfig } from "@/types";

const QUICK_PRESETS = QUICK_PRESET_IDS.map((id) =>
  BUILTIN_TEMPLATES.find((tpl) => tpl.id === id),
).filter((item): item is NonNullable<typeof item> => Boolean(item));

export function QuickPresetsBar({
  onSelectPreset,
}: {
  onSelectPreset: (config: ProjectSetupConfig) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/80 bg-card/75 px-3.5 py-2.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
        <span>Quick Presets:</span>
      </span>
      {QUICK_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset.config)}
          className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
        >
          {preset.name}
        </button>
      ))}
    </div>
  );
}
