"use client";

import { useId, useMemo, useState } from "react";
import { useCopyAction } from "@/lib/clipboard";
import {
  exportAllInOneToDirectory,
  isDirectoryPickerSupported,
} from "@/lib/folder-export";
import { buildAllInOneScript } from "@/lib/installer-scripts";
import {
  buildAllSetupBundle,
  type SetupCommandBlock,
  type ShellFormat,
} from "@/lib/setup-blocks";
import type { CustomizeSelections, GeneratedCustomizeOutput } from "@/types";
import { SetupStepCard } from "./SetupStepCard";
import { type ExportFeedback, SetupToolbar } from "./SetupToolbar";

interface SetupCommandsPanelProps {
  selections: CustomizeSelections;
  output: GeneratedCustomizeOutput;
  blocks: SetupCommandBlock[];
  shellFormat: ShellFormat;
  onShellFormatChange: (format: ShellFormat) => void;
  completedSignatures: Record<string, string>;
  onCompleteStep: (id: string, content: string) => void;
  onToggleStep: (id: string, content: string) => void;
  onCompleteAll: () => void;
  onResetSteps: () => void;
}

function createRandomHexSecret(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function SetupCommandsPanel({
  selections,
  output,
  blocks,
  shellFormat,
  onShellFormatChange,
  completedSignatures,
  onCompleteStep,
  onToggleStep,
  onCompleteAll,
  onResetSteps,
}: SetupCommandsPanelProps) {
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  const [generatedSecret, setGeneratedSecret] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<ExportFeedback | null>(
    null,
  );
  const baseId = useId();

  const resolvedBlocks = useMemo(
    () =>
      blocks.map((block) =>
        generatedSecret && block.content.includes('BETTER_AUTH_SECRET=""')
          ? {
              ...block,
              content: block.content.replace(
                'BETTER_AUTH_SECRET=""',
                `BETTER_AUTH_SECRET="${generatedSecret}"`,
              ),
            }
          : block,
      ),
    [blocks, generatedSecret],
  );

  const isStepDone = (block: SetupCommandBlock) =>
    completedSignatures[block.id] === block.content;

  const doneCount = resolvedBlocks.filter(isStepDone).length;
  const totalSteps = resolvedBlocks.length;
  const allDone = totalSteps > 0 && doneCount === totalSteps;
  const progressPct =
    totalSteps > 0 ? Math.round((doneCount / totalSteps) * 100) : 0;
  const nextIndex = resolvedBlocks.findIndex((b) => !isStepDone(b));

  const allSetupBundle = useMemo(
    () => buildAllSetupBundle(resolvedBlocks, shellFormat),
    [resolvedBlocks, shellFormat],
  );

  const { copyState: allCopyState, triggerCopy: copyAllSetup } = useCopyAction(
    allSetupBundle,
    onCompleteAll,
  );

  const handleDownloadAllInOne = () => {
    const ext = shellFormat === "powershell" ? "ps1" : "sh";
    const scriptContent = buildAllInOneScript(selections, output, shellFormat, {
      fromInstallerFolder: false,
      generatedSecret,
    });
    const blob = new Blob([scriptContent], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `setup-all.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveToFolder = async () => {
    if (!isDirectoryPickerSupported()) {
      setExportFeedback({
        tone: "warning",
        message:
          "Folder Picker requires Chrome or Edge over HTTPS/localhost. Use Script to download setup-all instead.",
      });
      return;
    }

    setIsExporting(true);
    setExportFeedback(null);
    try {
      const result = await exportAllInOneToDirectory(
        selections,
        output,
        generatedSecret,
      );
      setExportFeedback({
        tone: "success",
        message: `Saved ${result.fileCount} files to ${result.parentName}/${result.bundleFolder}/ — inspect scripts, then run run-setup.bat or setup-all.sh.`,
      });
      onCompleteAll();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      setExportFeedback({
        tone: "warning",
        message:
          "Could not write to the selected folder. Check permissions or use the Script download.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const setStepCollapsed = (id: string, collapsed: boolean) => {
    setCollapsedIds((prev) =>
      collapsed
        ? prev.includes(id)
          ? prev
          : [...prev, id]
        : prev.filter((item) => item !== id),
    );
  };

  return (
    <div className="space-y-3.5">
      <SetupToolbar
        doneCount={doneCount}
        totalSteps={totalSteps}
        allDone={allDone}
        progressPct={progressPct}
        shellFormat={shellFormat}
        allCopyState={allCopyState}
        isExporting={isExporting}
        exportFeedback={exportFeedback}
        onShellFormatChange={onShellFormatChange}
        onResetSteps={onResetSteps}
        onDownloadScript={handleDownloadAllInOne}
        onSaveToFolder={handleSaveToFolder}
        onCopyAll={copyAllSetup}
        onDismissFeedback={() => setExportFeedback(null)}
      />

      {resolvedBlocks.map((block, index) => (
        <SetupStepCard
          key={block.id}
          block={block}
          index={index}
          checkboxId={`${baseId}-${block.id}`}
          done={isStepDone(block)}
          isNext={index === nextIndex}
          collapsed={collapsedIds.includes(block.id)}
          hasGeneratedSecret={Boolean(generatedSecret)}
          onGenerateSecret={() => setGeneratedSecret(createRandomHexSecret())}
          onToggleCollapse={(open) => setStepCollapsed(block.id, !open)}
          onToggleStep={() => onToggleStep(block.id, block.content)}
          onCompleteStep={() => onCompleteStep(block.id, block.content)}
        />
      ))}
    </div>
  );
}
