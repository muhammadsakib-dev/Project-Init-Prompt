"use client";

import { Check, Copy, FileText, Terminal } from "lucide-react";
import { useState } from "react";
import { CodeBlock } from "@/components";
import { Button } from "@/components/ui/button";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import type { GeneratedBuilderOutput } from "@/types";

export function ManualSetupOutput({
  output,
}: {
  output: GeneratedBuilderOutput;
}) {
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
    "Setup commands copied",
  );
  const { copyState: agentsCopy, triggerCopy: copyAgents } = useCopyAction(
    activeAgentsFile?.content ?? "",
    undefined,
    `${activeAgentsFile?.filename ?? "AGENTS.md"} copied`,
  );

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="output-commands-heading"
        className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Terminal className="size-4 text-primary" aria-hidden="true" />
              <h3
                id="output-commands-heading"
                className="text-sm font-semibold text-foreground"
              >
                Setup Commands
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Run these commands in your terminal to scaffold and install your
              stack.
            </p>
          </div>

          <Button onClick={copyCommands} size="sm" className="gap-1.5">
            {cmdCopy === "copied" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>
              {cmdCopy === "copied" ? "Commands Copied" : "Copy All Commands"}
            </span>
          </Button>
        </div>

        <CodeBlock
          label={
            output.installBackendCommand
              ? "1. Frontend scaffold & packages"
              : "Project scaffold & packages"
          }
          language="bash"
          variant="command"
          content={output.installFrontendCommand}
          copyLabel="Copy"
        />

        {output.installBackendCommand ? (
          <CodeBlock
            label="2. Express TypeScript backend setup"
            language="bash"
            variant="command"
            content={output.installBackendCommand}
            copyLabel="Copy"
          />
        ) : null}
      </section>

      {activeAgentsFile ? (
        <section
          aria-labelledby="output-agents-heading"
          className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-primary" aria-hidden="true" />
                <h3
                  id="output-agents-heading"
                  className="text-sm font-semibold text-foreground"
                >
                  AGENTS.md (Clean Code Rules)
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Place in your repository root (keep any Next.js managed block at
                the top).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {output.directAgentsFiles.length > 1 ? (
                <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/60 p-0.5">
                  {output.directAgentsFiles.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setAgentsFileId(file.id)}
                      className={cn(
                        "rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors",
                        file.id === activeAgentsFile.id
                          ? "bg-card text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {file.filename}
                    </button>
                  ))}
                </div>
              ) : null}

              <Button
                onClick={copyAgents}
                size="sm"
                variant="outline"
                className="gap-1.5"
              >
                {agentsCopy === "copied" ? (
                  <Check className="size-3.5 text-primary" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>
                  {agentsCopy === "copied"
                    ? "Copied"
                    : `Copy ${activeAgentsFile.filename}`}
                </span>
              </Button>
            </div>
          </div>

          <CodeBlock
            label={activeAgentsFile.filename}
            language="markdown"
            content={activeAgentsFile.content}
            copyLabel="Copy AGENTS.md"
            downloadName={
              activeAgentsFile.filename.split("/").pop() ?? "AGENTS.md"
            }
          />
        </section>
      ) : null}
    </div>
  );
}
