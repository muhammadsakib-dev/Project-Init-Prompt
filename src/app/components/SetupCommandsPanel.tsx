"use client";

import { Check, ChevronDown, ChevronUp, Copy, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { CodeBlock } from "@/components";
import { useCopyAction } from "@/lib/clipboard";
import type { SetupCommandBlock, ShellFormat } from "@/lib/setup-blocks";

interface SetupCommandsPanelProps {
  blocks: SetupCommandBlock[];
  shellFormat: ShellFormat;
  onShellFormatChange: (format: ShellFormat) => void;
  completedSignatures: Record<string, string>;
  onCompleteStep: (id: string, content: string) => void;
  onToggleStep: (id: string, content: string) => void;
  onCompleteAll: () => void;
  onResetSteps: () => void;
}

export function SetupCommandsPanel({
  blocks,
  shellFormat,
  onShellFormatChange,
  completedSignatures,
  onCompleteStep,
  onToggleStep,
  onCompleteAll,
  onResetSteps,
}: SetupCommandsPanelProps) {
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);

  const isStepDone = (block: SetupCommandBlock) =>
    completedSignatures[block.id] === block.content;

  const doneCount = blocks.filter(isStepDone).length;
  const totalSteps = blocks.length;
  const allDone = totalSteps > 0 && doneCount === totalSteps;
  const progressPct =
    totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;
  const nextIndex = blocks.findIndex((b) => !isStepDone(b));

  const allSetupBundle = useMemo(
    () =>
      blocks
        .map((block) => `${block.bundlePrefix}${block.content}`)
        .join("\n\n"),
    [blocks],
  );

  const { copyState: allCopyState, triggerCopy: copyAllSetup } = useCopyAction(
    allSetupBundle,
    onCompleteAll,
  );

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const jumpToStep = (id: string) => {
    setCollapsedIds((prev) => prev.filter((item) => item !== id));
    const el = document.getElementById(`setup-step-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-ph-border bg-ph-bg p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ph-text">
              Setup Progress
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums ${
                allDone
                  ? "border-ph-success-border/60 bg-ph-success-soft text-ph-success-text"
                  : "border-ph-accent-border/40 bg-ph-accent-soft text-ph-accent-text"
              }`}
            >
              {doneCount}/{totalSteps} done
            </span>
            {allDone ? (
              <span className="rounded-full bg-ph-success px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                Ready to Build ✓
              </span>
            ) : (
              nextIndex >= 0 && (
                <button
                  type="button"
                  onClick={() => jumpToStep(blocks[nextIndex].id)}
                  className="text-xs font-medium text-ph-primary underline-offset-4 hover:underline"
                >
                  Next: Step 0{nextIndex + 1} · {blocks[nextIndex].shortLabel}
                </button>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="grid grid-cols-2 rounded-lg border border-ph-border bg-ph-surface p-0.5">
              {(["bash", "powershell"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={shellFormat === mode}
                  onClick={() => onShellFormatChange(mode)}
                  className={`min-h-[32px] rounded-md px-2.5 font-mono text-[11px] font-medium transition-colors duration-150 ${
                    shellFormat === mode
                      ? "bg-ph-primary text-ph-on-primary"
                      : "text-ph-muted hover:text-ph-text"
                  }`}
                >
                  {mode === "bash" ? "Bash" : "PowerShell"}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={doneCount === 0}
              onClick={onResetSteps}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-ph-border bg-ph-surface px-2.5 text-xs font-medium text-ph-text transition-colors duration-150 hover:border-ph-border-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={copyAllSetup}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors duration-150 ${
                allCopyState === "copied"
                  ? "border-ph-success bg-ph-success text-white"
                  : "border-ph-primary bg-ph-primary text-ph-on-primary hover:bg-ph-primary-hover"
              }`}
            >
              {allCopyState === "copied" ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {allCopyState === "copied" ? "Copied All ✓" : "Copy All Setup"}
              </span>
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Project setup checklist completion"
          className="h-2 w-full overflow-hidden rounded-full border border-ph-border bg-ph-surface"
        >
          <div
            className={`h-full transition-all duration-300 ${
              allDone ? "bg-ph-success" : "bg-ph-primary"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {blocks.map((block, index) => {
            const done = isStepDone(block);
            const isNext = index === nextIndex;
            return (
              <button
                key={block.id}
                type="button"
                onClick={() => jumpToStep(block.id)}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-2.5 font-mono text-xs transition-colors duration-150 ${
                  done
                    ? "border-ph-success-border/60 bg-ph-success-soft font-medium text-ph-success-text"
                    : isNext
                      ? "border-ph-primary bg-ph-accent-soft font-semibold text-ph-accent-text"
                      : "border-ph-border bg-ph-surface text-ph-muted hover:border-ph-border-strong hover:text-ph-text"
                }`}
              >
                {done && <Check className="h-3 w-3" aria-hidden="true" />}
                <span>
                  0{index + 1} {block.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {blocks.map((block, index) => {
        const done = isStepDone(block);
        const isNext = index === nextIndex;
        const collapsed = collapsedIds.includes(block.id);
        return (
          <div
            key={block.id}
            id={`setup-step-${block.id}`}
            className={`space-y-2.5 rounded-xl border p-3 transition-colors duration-150 ${
              done
                ? "border-ph-success-border/50 bg-ph-success-soft/30"
                : isNext
                  ? "border-ph-primary bg-ph-bg ring-1 ring-ph-primary/15"
                  : "border-ph-border bg-ph-bg"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                aria-pressed={done}
                onClick={() => onToggleStep(block.id, block.content)}
                className="flex min-h-[36px] min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                    done
                      ? "border-ph-success bg-ph-success text-white"
                      : isNext
                        ? "border-ph-primary bg-ph-surface"
                        : "border-ph-border-strong bg-ph-surface"
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block truncate text-sm font-semibold ${
                      done ? "text-ph-muted line-through" : "text-ph-text"
                    }`}
                  >
                    Step 0{index + 1}: {block.label}
                  </span>
                  <span className="block truncate text-xs text-ph-muted">
                    {block.hint}
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    done
                      ? "border-ph-success-border/60 bg-ph-success-soft text-ph-success-text"
                      : isNext
                        ? "border-ph-accent-border/50 bg-ph-accent-soft text-ph-accent-text"
                        : "border-ph-border bg-ph-surface text-ph-muted"
                  }`}
                >
                  {done ? "Done" : isNext ? "Up Next" : "Pending"}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCollapse(block.id)}
                  aria-expanded={!collapsed}
                  aria-label={
                    collapsed
                      ? `Expand ${block.label}`
                      : `Collapse ${block.label}`
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ph-border bg-ph-surface text-ph-text transition-colors duration-150 hover:border-ph-border-strong"
                >
                  {collapsed ? (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {!collapsed && (
              <CodeBlock
                label={block.label}
                language={block.language}
                variant="command"
                content={block.content}
                downloadName={block.downloadName}
                copyLabel={done ? "Copy Again" : "Copy & Mark Done"}
                onCopySuccess={() => onCompleteStep(block.id, block.content)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
