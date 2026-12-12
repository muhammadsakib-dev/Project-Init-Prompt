"use client";

import {
  ArrowRight,
  Check,
  FileText,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CodeBlock, PageHeader, StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import { getFrameworkMeta } from "@/registry";

export function OverviewClient() {
  const router = useRouter();
  const { config, output } = useBuilderOutput();
  const [agentsFileId, setAgentsFileId] = useState(
    output.directAgentsFiles[0]?.id ?? "agents-root",
  );

  useEffect(() => {
    const search = window.location.search;
    if (search.includes("cfg=")) {
      router.replace(`/builder${search}`);
    }
  }, [router]);

  const fw = getFrameworkMeta(config.framework);
  const activeAgentsFile =
    output.directAgentsFiles.find((file) => file.id === agentsFileId) ??
    output.directAgentsFiles[0];

  const { copyState: cmdState, triggerCopy: copyCommands } = useCopyAction(
    output.manualCommandsText,
    undefined,
    "Setup commands copied",
  );
  const { copyState: agentsState, triggerCopy: copyAgents } = useCopyAction(
    activeAgentsFile?.content ?? "",
    undefined,
    `${activeAgentsFile?.filename ?? "AGENTS.md"} copied`,
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Personal Stack Hub"
        title="Commands & AGENTS.md"
        description="Configure your stack once and grab clean terminal commands plus an AGENTS.md file with clean-code rules."
        actions={
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/builder" />}
            className="gap-1.5"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            <span>Configure Stack</span>
          </Button>
        }
      />

      <section
        aria-labelledby="active-stack-heading"
        className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="active-stack-heading"
                className="font-mono text-base font-semibold text-foreground"
              >
                {config.projectName}
              </h2>
              <Badge variant="secondary" className="font-mono text-[11px]">
                {fw.label} · {config.packageManager}
              </Badge>
            </div>
            <StackBadgeList items={output.stackBadges} maxVisible={8} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={copyCommands}
              className="gap-1.5"
            >
              {cmdState === "copied" ? (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <Terminal className="size-3.5" aria-hidden="true" />
              )}
              <span>{cmdState === "copied" ? "Copied" : "Copy Commands"}</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={copyAgents}
              className="gap-1.5"
            >
              {agentsState === "copied" ? (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              ) : (
                <FileText className="size-3.5" aria-hidden="true" />
              )}
              <span>
                {agentsState === "copied" ? "Copied" : "Copy AGENTS.md"}
              </span>
            </Button>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/builder" />}
              className="gap-1.5"
            >
              <span>Customize</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      <div className="space-y-6">
        <section aria-labelledby="home-commands-heading" className="space-y-3">
          <div className="flex items-center gap-2">
            <Terminal className="size-4 text-primary" aria-hidden="true" />
            <h2
              id="home-commands-heading"
              className="text-sm font-semibold text-foreground"
            >
              Setup Commands
            </h2>
          </div>
          <CodeBlock
            label={
              output.installBackendCommand
                ? "Frontend & Backend Setup"
                : "Terminal Setup"
            }
            language="bash"
            variant="command"
            content={output.manualCommandsText}
            copyLabel="Copy Commands"
          />
        </section>

        {activeAgentsFile ? (
          <section aria-labelledby="home-agents-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-primary" aria-hidden="true" />
                <h2
                  id="home-agents-heading"
                  className="text-sm font-semibold text-foreground"
                >
                  AGENTS.md (Clean Code Rules)
                </h2>
              </div>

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
    </div>
  );
}
