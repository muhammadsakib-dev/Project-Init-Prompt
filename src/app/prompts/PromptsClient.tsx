"use client";

import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CodePreview, PageHeader, StackBadgeList } from "@/components";
import { Button } from "@/components/ui/button";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

function FileStats({ content }: { content: string }) {
  const chars = content.length;
  const lines = content.split("\n").length;
  const approxTokens = Math.ceil(chars / 4);

  return (
    <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs">
      <div className="flex items-center gap-1.5">
        <CheckCircle2 className="size-3.5 text-ph-success" aria-hidden="true" />
        <dt className="text-muted-foreground">Status:</dt>
        <dd className="font-medium text-foreground">Ready</dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt className="text-muted-foreground">Characters:</dt>
        <dd className="font-mono text-foreground">{chars.toLocaleString()}</dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt className="text-muted-foreground">Est. tokens:</dt>
        <dd className="font-mono text-foreground">
          ~{approxTokens.toLocaleString()}
        </dd>
      </div>
      <div className="flex items-center gap-1.5">
        <dt className="text-muted-foreground">Lines:</dt>
        <dd className="font-mono text-foreground">{lines.toLocaleString()}</dd>
      </div>
    </dl>
  );
}

export function PromptsClient() {
  const { config, output } = useBuilderOutput();
  const [selectedId, setSelectedId] = useState(
    output.directAgentsFiles[0]?.id ?? "",
  );

  const activeFile =
    output.directAgentsFiles.find((file) => file.id === selectedId) ??
    output.directAgentsFiles[0] ??
    null;

  const { copyState, triggerCopy } = useCopyAction(
    activeFile?.content ?? "",
    undefined,
    `${activeFile?.filename ?? "AGENTS.md"} copied`,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outputs"
        title="AGENTS.md Rules"
        description={`Clean-code base rules and stack conventions generated for ${config.projectName}.`}
        actions={
          <>
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              render={<Link href="/builder" />}
              className="gap-1.5"
            >
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              <span>Edit stack</span>
            </Button>
            <Button
              size="lg"
              onClick={triggerCopy}
              disabled={!activeFile}
              className="gap-1.5"
            >
              {copyState === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {copyState === "copied"
                  ? "Copied"
                  : `Copy ${activeFile?.filename ?? "AGENTS.md"}`}
              </span>
            </Button>
          </>
        }
      />

      <StackBadgeList items={output.stackBadges} maxVisible={8} />

      {output.directAgentsFiles.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {output.directAgentsFiles.map((file) => {
            const selected = file.id === activeFile?.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedId(file.id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 font-mono text-xs font-medium transition-colors",
                  selected
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-elevated hover:text-foreground",
                )}
              >
                <FileText className="size-3.5" aria-hidden="true" />
                <span>{file.filename}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {activeFile ? (
        <div className="space-y-4">
          <FileStats content={activeFile.content} />
          <CodePreview
            filename={activeFile.filename}
            language="markdown"
            description="Drop into your project root (preserve the Next.js managed docs block at the top when present)."
            content={activeFile.content}
          />
        </div>
      ) : null}
    </div>
  );
}
