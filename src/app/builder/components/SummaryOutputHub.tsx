"use client";

import { AlertTriangle, ArrowLeft, Check, Share2 } from "lucide-react";
import { StackBadgeList } from "@/components";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useCopyAction } from "@/lib/clipboard";
import { encodeStackSearchParams } from "@/lib/stack-url";
import type {
  GeneratedBuilderOutput,
  ProjectSetupConfig,
  WizardStepId,
} from "@/types";
import { ManualSetupOutput } from "./ManualSetupOutput";

export function SummaryOutputHub({
  config,
  output,
  onBackToWizard,
}: {
  config: ProjectSetupConfig;
  output: GeneratedBuilderOutput;
  onBackToWizard: (step?: WizardStepId) => void;
}) {
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/builder?${encodeStackSearchParams(config)}&view=summary`
      : "";
  const { copyState: shareState, triggerCopy: triggerShareCopy } =
    useCopyAction(shareUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onBackToWizard("features-ops")}
              className="gap-1.5"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Edit Setup</span>
            </Button>
            <h2 className="font-mono text-base font-semibold text-foreground">
              {config.projectName}
            </h2>
          </div>

          <StackBadgeList items={output.stackBadges} />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={triggerShareCopy}
          className="gap-1.5"
        >
          {shareState === "copied" ? (
            <Check className="size-3.5 text-primary" aria-hidden="true" />
          ) : (
            <Share2 className="size-3.5" aria-hidden="true" />
          )}
          <span>{shareState === "copied" ? "Link Copied" : "Share URL"}</span>
        </Button>
      </div>

      {output.issues.length > 0 ? (
        <Alert className="border-ph-warning-border bg-ph-warning-soft text-ph-warning-text">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Notes</AlertTitle>
          <AlertDescription className="space-y-1 text-ph-warning-text/90">
            {output.issues.map((issue) => (
              <div key={issue.id} className="flex flex-wrap items-center gap-2">
                <span>
                  <strong>{issue.title}:</strong> {issue.detail}
                </span>
                <button
                  type="button"
                  onClick={() => onBackToWizard(issue.step)}
                  className="font-medium underline underline-offset-2"
                >
                  Adjust
                </button>
              </div>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      <ManualSetupOutput output={output} />
    </div>
  );
}
