"use client";

import { BookOpen, Sparkles } from "lucide-react";
import { useState } from "react";
import { CodeBlock } from "@/components";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DirectAgentsFile } from "@/types";

type AgentsViewMode = "direct" | "meta";

interface AgentsOutputPanelProps {
  directFiles: DirectAgentsFile[];
  metaPrompt: string;
  onCopySuccess: () => void;
}

export function AgentsOutputPanel({
  directFiles,
  metaPrompt,
  onCopySuccess,
}: AgentsOutputPanelProps) {
  const [mode, setMode] = useState<AgentsViewMode>("direct");

  return (
    <div className="space-y-3.5">
      <Tabs
        value={mode}
        onValueChange={(value) => setMode(value as AgentsViewMode)}
        className="w-full"
      >
        <TabsList className="grid h-9 w-full grid-cols-2">
          <TabsTrigger value="direct" className="gap-1.5 text-xs">
            <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Direct AGENTS.md</span>
          </TabsTrigger>
          <TabsTrigger value="meta" className="gap-1.5 text-xs">
            <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Meta-Prompt</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {mode === "direct" ? (
        <div className="space-y-3">
          {directFiles.map((file) => (
            <CodeBlock
              key={file.id}
              label={file.filename}
              language="markdown"
              variant="prompt"
              downloadName={file.filename}
              content={file.content}
              onCopySuccess={onCopySuccess}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs text-muted-foreground">
            Paste after scaffolding to synthesize an expanded{" "}
            <code className="rounded bg-accent px-1.5 py-0.5 font-mono text-[11px] text-accent-foreground">
              AGENTS.md
            </code>{" "}
            rulebook.
          </p>
          <CodeBlock
            label="agents-meta-prompt.md"
            language="markdown"
            variant="prompt"
            downloadName="agents-meta-prompt.md"
            content={metaPrompt}
            onCopySuccess={onCopySuccess}
          />
        </div>
      )}
    </div>
  );
}
