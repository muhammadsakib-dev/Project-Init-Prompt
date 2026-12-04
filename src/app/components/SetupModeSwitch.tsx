"use client";

import { Sparkles, Terminal } from "lucide-react";

export type SetupMode = "commands" | "prompt";

interface SetupModeSwitchProps {
  mode: SetupMode;
  onChange: (mode: SetupMode) => void;
}

export function SetupModeSwitch({ mode, onChange }: SetupModeSwitchProps) {
  return (
    <div className="space-y-2 rounded-xl border border-ph-border bg-ph-bg p-2.5">
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-ph-border bg-ph-surface p-1">
        <button
          type="button"
          aria-pressed={mode === "commands"}
          onClick={() => onChange("commands")}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors duration-150 ${
            mode === "commands"
              ? "bg-ph-primary text-ph-on-primary"
              : "text-ph-muted hover:text-ph-text"
          }`}
        >
          <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Setup Commands</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === "prompt"}
          onClick={() => onChange("prompt")}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors duration-150 ${
            mode === "prompt"
              ? "bg-ph-primary text-ph-on-primary"
              : "text-ph-muted hover:text-ph-text"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Init Prompt</span>
        </button>
      </div>
      <p className="px-1 text-xs font-medium text-ph-muted">
        {mode === "commands"
          ? "Run terminal steps manually in sequence."
          : "Paste this prompt into your AI coding agent to scaffold automatically."}
      </p>
    </div>
  );
}
