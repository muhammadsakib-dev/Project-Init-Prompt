"use client";

import { Layers, RotateCcw, ShieldCheck, X } from "lucide-react";

interface WorkbenchHeaderProps {
  isFullStack: boolean;
  hasAuth: boolean;
  slug: string;
  autoBackendReason: string | null;
  onUndoAutoBackend: () => void;
  onDismissNotice: () => void;
}

export function WorkbenchHeader({
  isFullStack,
  hasAuth,
  slug,
  autoBackendReason,
  onUndoAutoBackend,
  onDismissNotice,
}: WorkbenchHeaderProps) {
  return (
    <>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold leading-tight text-ph-text lg:text-[30px]">
            Project Customizer &amp; AI Prompt Workbench
          </h1>
          <p className="max-w-[70ch] text-base text-ph-muted">
            Pick an instant template or customize your stack to generate
            commands, initialization prompts, and{" "}
            <code className="rounded bg-ph-accent-soft px-1.5 py-0.5 font-mono text-sm text-ph-accent-text">
              AGENTS.md
            </code>{" "}
            rules immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium ${
              isFullStack
                ? "border-ph-accent-border/40 bg-ph-accent-soft text-ph-accent-text"
                : "border-ph-border bg-ph-surface text-ph-muted"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isFullStack ? "Full-Stack Split" : "Frontend Only"}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium ${
              hasAuth
                ? "border-ph-success-border/50 bg-ph-success-soft text-ph-success-text"
                : "border-ph-border bg-ph-surface text-ph-muted"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hasAuth ? "Better Auth" : "Public / No Auth"}</span>
          </span>
          <span className="rounded-full border border-ph-border bg-ph-surface px-3 py-1 font-mono text-xs text-ph-muted">
            ./{slug}
          </span>
        </div>
      </header>

      {autoBackendReason && (
        <output className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ph-warning-border/60 bg-ph-warning-soft px-4 py-2.5 text-sm shadow-sm">
          <p className="text-ph-warning-text">
            Enabled <span className="font-semibold">Express.js + TS</span>{" "}
            backend automatically for{" "}
            <span className="rounded bg-ph-surface/70 px-1.5 py-0.5 font-mono text-xs font-semibold">
              {autoBackendReason}
            </span>
            .
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUndoAutoBackend}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-ph-warning-border/60 bg-ph-surface px-2.5 text-xs font-semibold text-ph-text hover:border-ph-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              aria-label="Dismiss notice"
              onClick={onDismissNotice}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ph-warning-border/60 bg-ph-surface text-ph-muted hover:text-ph-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </output>
      )}
    </>
  );
}
