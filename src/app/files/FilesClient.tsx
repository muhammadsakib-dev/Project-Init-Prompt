"use client";

import { FolderDown, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CodePreview, PageHeader, StackBadgeList } from "@/components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBuilderOutput } from "@/lib/builder-workspace";
import {
  exportAllInOneToDirectory,
  isDirectoryPickerSupported,
} from "@/lib/folder-export";
import {
  buildAllInOneScript,
  generateAuthSecret,
} from "@/lib/installer-scripts";
import { toast } from "@/lib/toast";
import type { GeneratedFileItem } from "@/types";
import { FileTree } from "./components";

export function FilesClient() {
  const { config, output } = useBuilderOutput();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);

  const allFiles = useMemo<GeneratedFileItem[]>(() => {
    const items: GeneratedFileItem[] = [
      ...output.directAgentsFiles.map((file) => ({
        id: file.id,
        path: file.filename,
        label: file.filename,
        language: "markdown",
        description: "Project-specific coding agent rules and conventions",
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
        description: "Frontend environment variables template",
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

    items.push(
      {
        id: "script-powershell",
        path: "installer/setup-all.ps1",
        label: "installer/setup-all.ps1",
        language: "powershell",
        description: "Automated Windows PowerShell setup script",
        content: buildAllInOneScript(config, output, "powershell", {
          fromInstallerFolder: false,
        }),
      },
      {
        id: "script-bash",
        path: "installer/setup-all.sh",
        label: "installer/setup-all.sh",
        language: "bash",
        description: "Automated macOS / Linux Bash setup script",
        content: buildAllInOneScript(config, output, "bash", {
          fromInstallerFolder: false,
        }),
      },
      {
        id: "folder-blueprint",
        path: "docs/folder-structure.txt",
        label: "docs/folder-structure.txt",
        language: "tree",
        description: "Planned workspace directory tree",
        content: output.folderTree,
      },
    );

    return items;
  }, [config, output]);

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

  const handleExportFolder = async () => {
    setIsExporting(true);
    try {
      const hasSecret =
        Boolean(output.frontendEnvExample?.includes('SECRET=""')) ||
        Boolean(output.backendEnvExample?.includes('SECRET=""'));
      const result = await exportAllInOneToDirectory(
        config,
        output,
        hasSecret ? generateAuthSecret() : null,
      );
      toast("Installer bundle saved", {
        description: `${result.fileCount} files written to ${result.parentName}/${result.bundleFolder}`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Export failed";
      if (!msg.toLowerCase().includes("abort")) {
        toast("Could not save folder", {
          variant: "error",
          description:
            msg === "UNSUPPORTED_BROWSER"
              ? "File System Access API is not supported in this browser."
              : msg,
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outputs"
        title="Generated Files"
        description={`Inspect every configuration file, environment template, AGENTS.md, and setup script generated for ${config.projectName}.`}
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
              onClick={handleExportFolder}
              disabled={isExporting || !isDirectoryPickerSupported()}
              className="gap-1.5"
            >
              <FolderDown className="size-4" aria-hidden="true" />
              <span>{isExporting ? "Saving…" : "Export folder"}</span>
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
