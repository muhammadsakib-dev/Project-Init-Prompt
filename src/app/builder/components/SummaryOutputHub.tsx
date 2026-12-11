"use client";

import { AlertTriangle, ArrowLeft, Check, Share2 } from "lucide-react";
import { StackBadgeList } from "@/components";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCopyAction } from "@/lib/clipboard";
import { encodeStackSearchParams } from "@/lib/stack-url";
import type {
  GeneratedBuilderOutput,
  ProjectSetupConfig,
  WizardStepId,
} from "@/types";
import { ConfigFilesPanel } from "./ConfigFilesPanel";
import { DailyCommandsPanel } from "./DailyCommandsPanel";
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

  const totalInspectFiles =
    output.configFiles.length +
    output.directAgentsFiles.length +
    (output.frontendEnvExample ? 1 : 0) +
    (output.backendEnvExample ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onBackToWizard("features-ops")}
              className="gap-1.5"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Edit Configuration</span>
            </Button>
            <h2 className="text-lg font-semibold text-foreground">
              {config.projectName} — Manual Commands &amp; AGENTS.md
            </h2>
          </div>

          <StackBadgeList items={output.stackBadges} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
      </div>

      {output.issues.length > 0 ? (
        <Alert className="border-ph-warning-border bg-ph-warning-soft text-ph-warning-text">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Review Compatibility Notes</AlertTitle>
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
                  Fix in step
                </button>
              </div>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      <ManualSetupOutput output={output} />

      <Tabs defaultValue="files" className="space-y-4">
        <TabsList className="h-auto flex-wrap justify-start gap-1 bg-muted/80 p-1">
          <TabsTrigger value="files" className="px-3 py-1.5">
            Config &amp; Env Files ({totalInspectFiles})
          </TabsTrigger>
          <TabsTrigger value="daily" className="px-3 py-1.5">
            Daily Commands
          </TabsTrigger>
        </TabsList>

        <TabsContent value="files">
          <ConfigFilesPanel output={output} />
        </TabsContent>
        <TabsContent value="daily">
          <DailyCommandsPanel output={output} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
