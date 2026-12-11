"use client";

import { Bot, Check, Copy, FolderDown, KeyRound, Terminal } from "lucide-react";
import { useState } from "react";
import { CodeBlock } from "@/components";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useCopyAction } from "@/lib/clipboard";
import {
  exportAllInOneToDirectory,
  isDirectoryPickerSupported,
} from "@/lib/folder-export";
import {
  buildAllInOneScript,
  generateAuthSecret,
  type ShellFormat,
} from "@/lib/installer-scripts";
import { cn } from "@/lib/utils";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";
import { VerifyPackagesDialog } from "./VerifyPackagesDialog";

type LaunchMode = "agent" | "terminal";
type AgentScope = "full" | "rules-only";

function SegmentedSwitch<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (val: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-border bg-muted p-0.5 text-xs">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium",
            value === opt.id
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function OneClickLaunchpad({
  config,
  output,
}: {
  config: ProjectSetupConfig;
  output: GeneratedBuilderOutput;
}) {
  const [mode, setMode] = useState<LaunchMode>("agent");
  const [agentScope, setAgentScope] = useState<AgentScope>("full");
  const [shell, setShell] = useState<ShellFormat>("powershell");
  const [includeSecret, setIncludeSecret] = useState(true);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const hasAuthSecretSlot =
    Boolean(output.frontendEnvExample?.includes('SECRET=""')) ||
    Boolean(output.backendEnvExample?.includes('SECRET=""'));

  const activePrompt =
    agentScope === "full"
      ? output.agentMasterPrompt
      : output.agentRulesOnlyPrompt;
  const scriptText = buildAllInOneScript(config, output, shell, {
    fromInstallerFolder: false,
  });

  const { copyState: promptCopy, triggerCopy: copyPrompt } =
    useCopyAction(activePrompt);
  const { copyState: scriptCopy, triggerCopy: copyScript } =
    useCopyAction(scriptText);

  const handleSaveToFolder = async () => {
    setExportError(null);
    setExportStatus(null);
    setIsSaving(true);
    try {
      const secret =
        includeSecret && hasAuthSecretSlot ? generateAuthSecret() : null;
      const result = await exportAllInOneToDirectory(config, output, secret);
      setExportStatus(
        `Saved ${result.fileCount} files into "${result.parentName}/${result.bundleFolder}". Run run-setup.bat (Windows) or bash setup-all.sh (macOS/Linux).`,
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save files.";
      if (message === "UNSUPPORTED_BROWSER") {
        setExportError(
          "Your browser does not support File System Access API. Copy or download the script below instead.",
        );
      } else if (!message.toLowerCase().includes("abort")) {
        setExportError(message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-primary/25 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-muted p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("agent")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
              mode === "agent"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Bot className="size-3.5" aria-hidden="true" />
            <span>AI Agent (1-Click Prompt)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("terminal")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
              mode === "terminal"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Terminal className="size-3.5" aria-hidden="true" />
            <span>Terminal / Auto Script</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VerifyPackagesDialog packages={output.verifiedPackages} />
          {mode === "agent" ? (
            <Button onClick={copyPrompt} size="sm" className="gap-1.5">
              {promptCopy === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {promptCopy === "copied"
                  ? "Master Prompt Copied"
                  : "Copy 1-Click Agent Prompt"}
              </span>
            </Button>
          ) : (
            <>
              <Button
                onClick={copyScript}
                variant="outline"
                size="sm"
                className="gap-1.5"
              >
                {scriptCopy === "copied" ? (
                  <Check className="size-4 text-primary" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
                <span>
                  {scriptCopy === "copied"
                    ? "Script Copied"
                    : "Copy 1-Click Script"}
                </span>
              </Button>
              <Button
                onClick={handleSaveToFolder}
                disabled={isSaving || !isDirectoryPickerSupported()}
                size="sm"
                className="gap-1.5"
              >
                <FolderDown className="size-4" aria-hidden="true" />
                <span>{isSaving ? "Saving..." : "Save Bundle to Folder"}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {mode === "agent" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Includes CLI scaffold, dependencies, folder structure, configs,
              and AGENTS.md rules in one single paste.
            </span>
            <SegmentedSwitch
              value={agentScope}
              onChange={setAgentScope}
              options={[
                { id: "full", label: "Full Bootstrap" },
                { id: "rules-only", label: "Structure & Rules Only" },
              ]}
            />
          </div>

          <CodeBlock
            label={
              agentScope === "full"
                ? "bootstrap-prompt.md (CLI + Folder Tree + Configs + AGENTS.md)"
                : "structure-rules-prompt.md (Folder Tree + Configs + AGENTS.md)"
            }
            language="markdown"
            content={activePrompt}
            copyLabel="Copy Prompt"
            downloadName={
              agentScope === "full"
                ? "bootstrap-prompt.md"
                : "structure-rules-prompt.md"
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Scaffolds project, installs dependencies, creates folders, writes
              configs, and appends AGENTS.md rules automatically.
            </span>
            <SegmentedSwitch
              value={shell}
              onChange={setShell}
              options={[
                { id: "powershell", label: "PowerShell (.ps1)" },
                { id: "bash", label: "Bash (.sh)" },
              ]}
            />
          </div>

          {hasAuthSecretSlot ? (
            <label
              htmlFor="toggle-gen-secret"
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs"
            >
              <span className="flex items-center gap-2 text-muted-foreground">
                <KeyRound
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Generate 256-bit random auth secret locally when saving folder
                  bundle
                </span>
              </span>
              <Switch
                id="toggle-gen-secret"
                size="sm"
                checked={includeSecret}
                onCheckedChange={setIncludeSecret}
              />
            </label>
          ) : null}

          {exportStatus ? (
            <Alert className="border-ph-success-border bg-ph-success-soft text-ph-success-text">
              <AlertTitle>Bundle Saved Safely</AlertTitle>
              <AlertDescription className="text-ph-success-text/90">
                {exportStatus}
              </AlertDescription>
            </Alert>
          ) : null}

          {exportError ? (
            <Alert variant="destructive">
              <AlertTitle>Export Notice</AlertTitle>
              <AlertDescription>{exportError}</AlertDescription>
            </Alert>
          ) : null}

          <CodeBlock
            label={shell === "powershell" ? "setup-all.ps1" : "setup-all.sh"}
            language={shell === "powershell" ? "powershell" : "bash"}
            content={scriptText}
            variant="command"
            copyLabel="Copy Script"
            downloadName={
              shell === "powershell" ? "setup-all.ps1" : "setup-all.sh"
            }
          />
        </div>
      )}
    </div>
  );
}
