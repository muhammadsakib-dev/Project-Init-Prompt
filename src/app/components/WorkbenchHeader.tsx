"use client";

import { RotateCcw, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { CustomBackendOption, CustomPackageManager } from "@/types";

interface WorkbenchHeaderProps {
  backend: CustomBackendOption;
  packageManager: CustomPackageManager;
  hasAuth: boolean;
  slug: string;
  autoBackendReason: string | null;
  onUndoAutoBackend: () => void;
  onDismissNotice: () => void;
}

export function WorkbenchHeader({
  backend,
  packageManager,
  hasAuth,
  slug,
  autoBackendReason,
  onUndoAutoBackend,
  onDismissNotice,
}: WorkbenchHeaderProps) {
  const modeLabel =
    backend === "express-ts"
      ? "Full-Stack Split"
      : backend === "nextjs-fullstack"
        ? "Next.js Full-Stack"
        : "Frontend";

  return (
    <>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Project &amp; Prompt Workbench
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a template or tailor your stack to copy setup commands and{" "}
            <code className="rounded bg-accent px-1.5 py-0.5 font-mono text-xs text-accent-foreground">
              AGENTS.md
            </code>{" "}
            rules.
          </p>
        </div>

        <div className="inline-flex w-fit flex-wrap items-center gap-2 rounded-full border border-border/80 bg-ph-glass px-3 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur-sm">
          <span
            className={
              backend !== "none"
                ? "font-medium text-accent-foreground"
                : "text-muted-foreground"
            }
          >
            {modeLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={
              hasAuth
                ? "font-medium text-ph-success-text"
                : "text-muted-foreground"
            }
          >
            {hasAuth ? "Better Auth" : "No Auth"}
          </span>
          <span aria-hidden="true">·</span>
          <span>{packageManager}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-foreground">./{slug}</span>
        </div>
      </header>

      {autoBackendReason && (
        <Alert className="flex flex-wrap items-center justify-between gap-3 border-ph-warning-border/60 bg-ph-warning-soft px-3.5 py-2.5 text-ph-warning-text">
          <AlertDescription className="text-xs text-ph-warning-text sm:text-sm">
            Enabled <span className="font-semibold">Express.js</span> backend
            for{" "}
            <span className="rounded bg-card/80 px-1.5 py-0.5 font-mono text-xs font-medium text-foreground">
              {autoBackendReason}
            </span>
            .
          </AlertDescription>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onUndoAutoBackend}
              className="h-8 border-ph-warning-border/60 bg-card/90 text-xs text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Undo</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Dismiss notice"
              onClick={onDismissNotice}
              className="h-8 w-8 border-ph-warning-border/60 bg-card/90 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </Alert>
      )}
    </>
  );
}
