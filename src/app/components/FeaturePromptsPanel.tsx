"use client";

import { useState } from "react";
import { CodeBlock } from "@/components";
import { Button } from "@/components/ui/button";
import type { FeaturePromptItem } from "@/types";

interface FeaturePromptsPanelProps {
  prompts: FeaturePromptItem[];
  onCopySuccess: () => void;
}

export function FeaturePromptsPanel({
  prompts,
  onCopySuccess,
}: FeaturePromptsPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(
    prompts[0]?.id ?? "pre-deploy",
  );

  const activePrompt =
    prompts.find((item) => item.id === selectedId) ?? prompts[0];

  if (!activePrompt) return null;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-1.5">
        {prompts.map((item) => {
          const active = item.id === activePrompt.id;
          return (
            <Button
              key={item.id}
              type="button"
              variant={active ? "default" : "outline"}
              size="sm"
              aria-pressed={active}
              onClick={() => setSelectedId(item.id)}
              className="h-8 text-xs"
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        {activePrompt.description}
      </p>

      <CodeBlock
        label={activePrompt.filename}
        language="markdown"
        variant="prompt"
        downloadName={activePrompt.filename}
        content={activePrompt.content}
        onCopySuccess={onCopySuccess}
      />
    </div>
  );
}
