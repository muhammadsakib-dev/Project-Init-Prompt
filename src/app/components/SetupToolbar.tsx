"use client";

import {
  Check,
  Copy,
  Download,
  FolderOutput,
  RotateCcw,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { CopyState } from "@/lib/clipboard";
import type { ShellFormat } from "@/lib/setup-blocks";

export interface ExportFeedback {
  tone: "success" | "warning";
  message: string;
}

interface SetupToolbarProps {
  doneCount: number;
  totalSteps: number;
  allDone: boolean;
  progressPct: number;
  shellFormat: ShellFormat;
  allCopyState: CopyState;
  isExporting: boolean;
  exportFeedback: ExportFeedback | null;
  onShellFormatChange: (format: ShellFormat) => void;
  onResetSteps: () => void;
  onDownloadScript: () => void;
  onSaveToFolder: () => void;
  onCopyAll: () => void;
  onDismissFeedback: () => void;
}

export function SetupToolbar({
  doneCount,
  totalSteps,
  allDone,
  progressPct,
  shellFormat,
  allCopyState,
  isExporting,
  exportFeedback,
  onShellFormatChange,
  onResetSteps,
  onDownloadScript,
  onSaveToFolder,
  onCopyAll,
  onDismissFeedback,
}: SetupToolbarProps) {
  return (
    <div className="space-y-2.5 rounded-xl border border-border/80 bg-card/65 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-medium tabular-nums text-foreground">
            {doneCount}/{totalSteps} done
          </span>
          {allDone && (
            <Badge
              variant="outline"
              className="border-ph-success-border/60 bg-ph-success-soft font-mono text-[11px] text-ph-success-text"
            >
              Ready to Build ✓
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="grid grid-cols-2 rounded-lg border border-border/80 bg-muted/75 p-0.5">
            {(["bash", "powershell"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={shellFormat === mode}
                onClick={() => onShellFormatChange(mode)}
                className={`min-h-[28px] rounded-md px-2 font-mono text-[11px] font-medium transition-colors duration-150 ${
                  shellFormat === mode
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {mode === "bash" ? "Bash" : "PowerShell"}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={doneCount === 0}
            onClick={onResetSteps}
            aria-label="Reset completed steps"
            title="Reset checklist"
            className="h-8 bg-card/80 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDownloadScript}
            title={`Download All-in-One setup-all.${shellFormat === "powershell" ? "ps1" : "sh"}`}
            className="h-8 bg-card/80 text-xs text-muted-foreground hover:text-foreground"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Script</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isExporting}
            onClick={onSaveToFolder}
            title="Pick a folder in your browser to save All-in-One installer, AGENTS.md, init-prompt, and .env"
            className="h-8 border-ph-accent-border/50 bg-accent/70 text-xs text-accent-foreground hover:bg-accent"
          >
            <FolderOutput className="size-3.5" aria-hidden="true" />
            <span>{isExporting ? "Saving..." : "Save to Folder"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onCopyAll}
            className={`h-8 text-xs ${
              allCopyState === "copied"
                ? "bg-ph-success text-white hover:bg-ph-success"
                : ""
            }`}
          >
            {allCopyState === "copied" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>
              {allCopyState === "copied" ? "Copied All ✓" : "Copy All"}
            </span>
          </Button>
        </div>
      </div>

      <Progress
        value={progressPct}
        aria-label="Project setup checklist completion"
        className={`[&_[data-slot=progress-track]]:h-1.5 ${allDone ? "[&_[data-slot=progress-indicator]]:bg-ph-success" : ""}`}
      />

      {exportFeedback && (
        <Alert
          className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
            exportFeedback.tone === "success"
              ? "border-ph-success-border/60 bg-ph-success-soft text-ph-success-text"
              : "border-ph-warning-border/60 bg-ph-warning-soft text-ph-warning-text"
          }`}
        >
          <AlertDescription className="text-xs text-current">
            {exportFeedback.message}
          </AlertDescription>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Dismiss export status"
            onClick={onDismissFeedback}
            className="shrink-0 text-current hover:bg-black/5"
          >
            <X className="size-3" aria-hidden="true" />
          </Button>
        </Alert>
      )}
    </div>
  );
}
