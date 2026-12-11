"use client";

import { Check, Copy, FileText, Terminal } from "lucide-react";
import { useState } from "react";
import { CodeBlock } from "@/components";
import { Button } from "@/components/ui/button";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import type { GeneratedBuilderOutput } from "@/types";
import { VerifyPackagesDialog } from "./VerifyPackagesDialog";

type OutputTab = "commands" | "agents";

export function ManualSetupOutput({
  output,
}: {
  output: GeneratedBuilderOutput;
}) {
  const [tab, setTab] = useState<OutputTab>("commands");
  const [agentsFileId, setAgentsFileId] = useState<string>(
    output.directAgentsFiles[0]?.id ?? "agents-root",
  );

  const activeAgentsFile =
    output.directAgentsFiles.find((file) => file.id === agentsFileId) ??
    output.directAgentsFiles[0] ??
    null;

  const { copyState: cmdCopy, triggerCopy: copyCommands } = useCopyAction(
    output.manualCommandsText,
    undefined,
    "Manual commands copied",
  );
  const { copyState: agentsCopy, triggerCopy: copyAgents } = useCopyAction(
    activeAgentsFile?.content ?? "",
    undefined,
    `${activeAgentsFile?.filename ?? "AGENTS.md"} copied`,
  );

  return (
    <div className="space-y-4 rounded-2xl border border-primary/25 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-muted p-1 text-xs">
          <button
            type="button"
            onClick={() => setTab("commands")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
              tab === "commands"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Terminal className="size-3.5" aria-hidden="true" />
            <span>Manual Commands</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("agents")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
              tab === "agents"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <FileText className="size-3.5" aria-hidden="true" />
            <span>AGENTS.md (Clean Rules)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VerifyPackagesDialog packages={output.verifiedPackages} />
          {tab === "commands" ? (
            <Button onClick={copyCommands} size="sm" className="gap-1.5">
              {cmdCopy === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {cmdCopy === "copied"
                  ? "Commands Copied"
                  : "Copy Manual Commands"}
              </span>
            </Button>
          ) : (
            <Button
              onClick={copyAgents}
              disabled={!activeAgentsFile}
              size="sm"
              className="gap-1.5"
            >
              {agentsCopy === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {agentsCopy === "copied"
                  ? "AGENTS.md Copied"
                  : `Copy ${activeAgentsFile?.filename ?? "AGENTS.md"}`}
              </span>
            </Button>
          )}
        </div>
      </div>

      {tab === "commands" ? (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Run these commands manually in your terminal step by step to
            scaffold the project and install selected packages.
          </p>

          <CodeBlock
            label={
              output.installBackendCommand
                ? "1. Frontend scaffold & dependencies"
                : "Project scaffold & dependencies"
            }
            language="bash"
            variant="command"
            content={output.installFrontendCommand}
            copyLabel="Copy Commands"
          />

          {output.installBackendCommand ? (
            <CodeBlock
              label="2. Express TypeScript backend setup"
              language="bash"
              variant="command"
              content={output.installBackendCommand}
              copyLabel="Copy Backend"
            />
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Drop into your repository root (keep the Next.js managed block at
              the top if present). Includes all clean-code, architecture, and
              stack rules.
            </p>
            {output.directAgentsFiles.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {output.directAgentsFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setAgentsFileId(file.id)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-xs transition-colors",
                      file.id === activeAgentsFile?.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {file.filename}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {activeAgentsFile ? (
            <CodeBlock
              label={activeAgentsFile.filename}
              language="markdown"
              content={activeAgentsFile.content}
              copyLabel="Copy AGENTS.md"
              downloadName={
                activeAgentsFile.filename.split("/").pop() ?? "AGENTS.md"
              }
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
