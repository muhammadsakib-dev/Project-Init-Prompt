"use client";

import { useState } from "react";
import { CodeBlock } from "@/components";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { GeneratedBuilderOutput, GeneratedFileItem } from "@/types";

export function ConfigFilesPanel({
  output,
}: {
  output: GeneratedBuilderOutput;
}) {
  const files: GeneratedFileItem[] = [
    ...output.directAgentsFiles.map((agentFile) => ({
      id: agentFile.id,
      path: agentFile.filename,
      label: agentFile.filename,
      language: "markdown",
      description: "Project-specific coding agent rules and constraints",
      content: agentFile.content,
    })),
    ...output.configFiles,
  ];

  if (output.frontendEnvExample) {
    files.push({
      id: "frontend-env-example",
      path: output.installBackendCommand
        ? "frontend/.env.example"
        : ".env.example",
      label: output.installBackendCommand
        ? "frontend/.env.example"
        : ".env.example",
      language: "dotenv",
      description: "Frontend environment variables template",
      content: output.frontendEnvExample,
    });
  }

  if (output.backendEnvExample) {
    files.push({
      id: "backend-env-example",
      path: "backend/.env.example",
      label: "backend/.env.example",
      language: "dotenv",
      description: "Express API environment variables template",
      content: output.backendEnvExample,
    });
  }

  const [selectedId, setSelectedId] = useState<string>(files[0]?.id ?? "");
  const activeFile = files.find((f) => f.id === selectedId) ?? files[0] ?? null;

  if (!activeFile) {
    return (
      <Alert>
        <AlertTitle>No Individual Files to Inspect</AlertTitle>
        <AlertDescription>
          Enable AGENTS.md rules, Docker, Quality Tools, shadcn/ui, Database,
          Auth, or Payments to inspect individual starter files.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {files.map((file) => {
          const isCurrent = file.id === activeFile.id;
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => setSelectedId(file.id)}
              className={cn(
                "min-h-[34px] rounded-lg border px-3 py-1 font-mono text-xs transition-colors",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              {file.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">{activeFile.description}</p>

      <CodeBlock
        label={activeFile.path}
        language={activeFile.language}
        content={activeFile.content}
        downloadName={activeFile.path.split("/").pop() ?? "config.txt"}
      />
    </div>
  );
}
