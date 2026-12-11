"use client";

import { Check, Copy, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CodePreview, PageHeader, StackBadgeList } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { useCopyAction } from "@/lib/clipboard";
import type { GeneratedFileItem } from "@/types";
import { FileTree } from "./components";

export function FilesClient() {
  const { config, output } = useBuilderOutput();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");

  const { copyState, triggerCopy } = useCopyAction(
    output.manualCommandsText,
    undefined,
    "Manual commands copied",
  );

  const allFiles = useMemo<GeneratedFileItem[]>(() => {
    const items: GeneratedFileItem[] = [
      {
        id: "manual-commands",
        path: "manual-commands.sh",
        label: "manual-commands.sh",
        language: "bash",
        description: "Step-by-step manual terminal commands for your stack",
        content: output.manualCommandsText,
      },
      ...output.directAgentsFiles.map((file) => ({
        id: file.id,
        path: file.filename,
        label: file.filename,
        language: "markdown",
        description: "Project-specific clean code rules for AI coding agents",
        content: file.content,
      })),
      ...output.configFiles,
    ];

    if (output.frontendEnvExample) {
      const path = output.installBackendCommand
        ? "frontend/.env.example"
        : ".env.example";
      items.push({
        id: "frontend-env-example",
        path,
        label: path,
        language: "dotenv",
        description: "Frontend / app environment variables template",
        content: output.frontendEnvExample,
      });
    }

    if (output.backendEnvExample) {
      items.push({
        id: "backend-env-example",
        path: "backend/.env.example",
        label: "backend/.env.example",
        language: "dotenv",
        description: "Express API environment variables template",
        content: output.backendEnvExample,
      });
    }

    items.push({
      id: "folder-blueprint",
      path: "docs/folder-structure.txt",
      label: "docs/folder-structure.txt",
      language: "tree",
      description: "Planned workspace directory tree",
      content: output.folderTree,
    });

    return items;
  }, [output]);

  const filteredFiles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return allFiles;
    return allFiles.filter((file) =>
      `${file.path} ${file.language} ${file.description}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allFiles, query]);

  const activeFile =
    filteredFiles.find((file) => file.id === selectedId) ??
    filteredFiles[0] ??
    null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outputs"
        title="Generated Files"
        description={`Inspect manual commands, AGENTS.md clean-code rules, config files, and .env.example for ${config.projectName}.`}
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
            <Button size="lg" onClick={triggerCopy} className="gap-1.5">
              {copyState === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {copyState === "copied" ? "Copied" : "Copy manual commands"}
              </span>
            </Button>
          </>
        }
      />

      <StackBadgeList items={output.stackBadges} maxVisible={8} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <aside
          aria-label="File explorer"
          className="overflow-hidden rounded-xl border border-border bg-card lg:col-span-4 xl:col-span-3"
        >
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter files…"
                aria-label="Filter generated files"
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="scrollbar-thin max-h-[560px] overflow-y-auto p-2">
            {filteredFiles.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                No files match “{query}”
              </p>
            ) : (
              <FileTree
                files={filteredFiles}
                selectedId={activeFile?.id ?? ""}
                onSelectFile={setSelectedId}
              />
            )}
          </div>

          <div className="border-t border-border bg-elevated/40 px-3 py-2 font-mono text-[11px] text-muted-foreground">
            {filteredFiles.length} of {allFiles.length} files
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-8 xl:col-span-9">
          {activeFile ? (
            <CodePreview
              filename={activeFile.path}
              language={activeFile.language}
              content={activeFile.content}
              description={activeFile.description}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-xs text-muted-foreground">
              Select a file from the explorer to inspect its contents.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
