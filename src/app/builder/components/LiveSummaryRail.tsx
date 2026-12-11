"use client";

import { AlertTriangle, ArrowRight, Bot, Check, Copy } from "lucide-react";
import { StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCopyAction } from "@/lib/clipboard";
import { buildAllInOneScript } from "@/lib/installer-scripts";
import { getFrameworkMeta, resolveGoogleFont } from "@/registry";
import type {
  GeneratedBuilderOutput,
  ProjectSetupConfig,
  WizardStepId,
} from "@/types";

export function LiveSummaryRail({
  config,
  output,
  onJumpToStep,
  onOpenSummary,
}: {
  config: ProjectSetupConfig;
  output: GeneratedBuilderOutput;
  onJumpToStep: (step: WizardStepId) => void;
  onOpenSummary: () => void;
}) {
  const fw = getFrameworkMeta(config.framework);
  const { copyState: promptState, triggerCopy: copyPrompt } = useCopyAction(
    output.agentMasterPrompt,
  );
  const psScript = buildAllInOneScript(config, output, "powershell", {
    fromInstallerFolder: false,
  });
  const { copyState: cliState, triggerCopy: copyCli } = useCopyAction(psScript);

  const summaryRows: { label: string; value: string; step: WizardStepId }[] = [
    {
      label: "Foundation",
      value: `${fw.label} · ${config.packageManager}`,
      step: "foundation",
    },
    {
      label: "Backend",
      value:
        config.backend === "express-ts"
          ? "Express TS API"
          : config.backend === "native-fullstack"
            ? "Native Full-Stack"
            : "Frontend-Only",
      step: "foundation",
    },
    {
      label: "CLI Setup",
      value: `${config.language.toUpperCase()} · ${config.linter} · ${config.tailwind ? "Tailwind" : "CSS"}`,
      step: "framework-cli",
    },
    {
      label: "UI System",
      value:
        config.uiLibrary === "shadcn-ui"
          ? `shadcn (${config.shadcn.base}-${config.shadcn.style})`
          : config.uiLibrary,
      step: "ui-data",
    },
    ...(config.googleFont.enabled
      ? [
          {
            label: "Google Font",
            value: resolveGoogleFont(config.googleFont).summaryLabel,
            step: "ui-data" as WizardStepId,
          },
        ]
      : []),
    {
      label: "Database",
      value: config.database,
      step: "ui-data",
    },
    {
      label: "Auth / Pay",
      value: `${config.authEnabled ? config.authProvider : "No Auth"} · ${config.paymentsEnabled && config.paymentProviders.length > 0 ? config.paymentProviders.join("+") : "No Pay"}`,
      step: "features-ops",
    },
    {
      label: "Structure",
      value: `${config.architecturePattern} (${config.directories.length} dirs)`,
      step: "blueprint",
    },
  ];

  return (
    <Card className="lg:sticky lg:top-20">
      <CardHeader className="space-y-3 border-b border-border/70 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">
            Live Selection Summary
          </CardTitle>
          <Badge variant="outline" className="font-mono text-[11px]">
            {output.configFiles.length + output.directAgentsFiles.length} files
          </Badge>
        </div>
        <StackBadgeList items={output.stackBadges} maxVisible={6} />
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <dl className="divide-y divide-border/60 text-xs">
          {summaryRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-2"
            >
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onJumpToStep(row.step)}
                  className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  {row.value}
                </button>
              </dd>
            </div>
          ))}
        </dl>

        {output.issues.length > 0 ? (
          <div className="space-y-1.5 rounded-xl border border-ph-warning-border bg-ph-warning-soft p-3 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-ph-warning-text">
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              <span>{output.issues.length} Notice(s)</span>
            </div>
            {output.issues.slice(0, 2).map((issue) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => onJumpToStep(issue.step)}
                className="block text-left text-ph-warning-text/90 hover:text-ph-warning-text"
              >
                • {issue.title}
              </button>
            ))}
          </div>
        ) : null}

        <div className="space-y-2 pt-1">
          <Button onClick={copyPrompt} className="w-full gap-1.5" size="lg">
            {promptState === "copied" ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Bot className="size-4" aria-hidden="true" />
            )}
            <span>
              {promptState === "copied"
                ? "1-Click Agent Prompt Copied"
                : "Copy 1-Click Agent Prompt"}
            </span>
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={copyCli}
              variant="outline"
              size="sm"
              className="gap-1.5"
            >
              {cliState === "copied" ? (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
              <span>{cliState === "copied" ? "Copied" : "Copy Script"}</span>
            </Button>

            <Button
              onClick={onOpenSummary}
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <span>Full Launchpad</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
