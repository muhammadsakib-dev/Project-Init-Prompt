"use client";

import { Check, FolderTree, Sparkles, Terminal } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { CodeBlock, StackBadgeList } from "@/components";
import { buildSetupCommandBlocks } from "@/lib/setup-blocks";
import type { DailyCommandsData, GeneratedCustomizeOutput } from "@/types";
import { DailyCommandsTable } from "./DailyCommandsTable";
import { SetupCommandsPanel } from "./SetupCommandsPanel";

type OutputTab = "setup" | "meta" | "daily";
type SetupMode = "commands" | "prompt";

const OUTPUT_TABS: { id: OutputTab; shortcut: string; label: string }[] = [
  { id: "setup", shortcut: "1", label: "1. Project Setup" },
  { id: "meta", shortcut: "2", label: "2. AGENTS.md" },
  { id: "daily", shortcut: "3", label: "3. Daily Commands" },
];

interface LiveOutputPanelProps {
  output: GeneratedCustomizeOutput;
  dailyCommands: DailyCommandsData;
}

export function LiveOutputPanel({
  output,
  dailyCommands,
}: LiveOutputPanelProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>("setup");
  const [setupMode, setSetupMode] = useState<SetupMode>("commands");
  const [showTree, setShowTree] = useState(false);
  const [copiedTabs, setCopiedTabs] = useState<OutputTab[]>([]);
  const [completedSignatures, setCompletedSignatures] = useState<
    Record<string, string>
  >({});
  const baseId = useId();

  const setupBlocks = useMemo(() => buildSetupCommandBlocks(output), [output]);
  const doneCount = setupBlocks.filter(
    (b) => completedSignatures[b.id] === b.content,
  ).length;

  const markTabCopied = (tab: OutputTab) => {
    setCopiedTabs((prev) => (prev.includes(tab) ? prev : [...prev, tab]));
  };

  const handleCompleteStep = (id: string, content: string) => {
    setCompletedSignatures((prev) => ({ ...prev, [id]: content }));
    markTabCopied("setup");
  };

  const handleToggleStep = (id: string, content: string) => {
    setCompletedSignatures((prev) => {
      if (prev[id] === content) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: content };
    });
  };

  const handleCompleteAll = () => {
    const next: Record<string, string> = {};
    for (const block of setupBlocks) {
      next[block.id] = block.content;
    }
    setCompletedSignatures(next);
    markTabCopied("setup");
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      const matched = OUTPUT_TABS.find((t) => t.shortcut === event.key);
      if (matched) {
        setActiveTab(matched.id);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = OUTPUT_TABS.findIndex((t) => t.id === activeTab);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveTab(OUTPUT_TABS[(idx + 1) % OUTPUT_TABS.length].id);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveTab(
        OUTPUT_TABS[(idx - 1 + OUTPUT_TABS.length) % OUTPUT_TABS.length].id,
      );
    }
  };

  return (
    <section
      id="live-output"
      aria-labelledby="live-output-heading"
      className="space-y-4 rounded-xl border border-ph-border bg-ph-surface p-5"
    >
      <div className="space-y-2 border-b border-ph-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2
              id="live-output-heading"
              className="text-[18px] font-semibold text-ph-text"
            >
              Generated Output (Live)
            </h2>
            <span className="rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs text-ph-muted">
              {output.stackBadges.length} items
            </span>
          </div>

          <button
            type="button"
            aria-expanded={showTree}
            onClick={() => setShowTree((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 ${
              showTree
                ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showTree ? "Hide Tree" : "Folder Tree"}</span>
          </button>
        </div>

        <StackBadgeList items={output.stackBadges} />

        {showTree && (
          <div className="pt-2">
            <CodeBlock
              label="Target Project Structure"
              language="tree"
              variant="command"
              content={output.folderTree}
            />
          </div>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Generated output tabs (press 1-3)"
        onKeyDown={handleTabKeyDown}
        className="grid grid-cols-1 gap-1.5 rounded-lg border border-ph-border bg-ph-bg p-1 sm:grid-cols-3"
      >
        {OUTPUT_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          const isCopied = copiedTabs.includes(tab.id);
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors duration-150 ${
                selected
                  ? "bg-ph-primary text-ph-on-primary"
                  : "text-ph-muted hover:text-ph-text"
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === "setup" && (
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    selected
                      ? "bg-ph-on-primary/15 text-ph-on-primary"
                      : "border border-ph-border bg-ph-surface text-ph-muted"
                  }`}
                >
                  {doneCount}/{setupBlocks.length}
                </span>
              )}
              {isCopied && (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {activeTab === "setup" && (
        <div
          id={`${baseId}-panel-setup`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-setup`}
          className="space-y-4"
        >
          <div className="space-y-2 rounded-xl border border-ph-border bg-ph-bg p-2.5">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-ph-border bg-ph-surface p-1">
              <button
                type="button"
                aria-pressed={setupMode === "commands"}
                onClick={() => setSetupMode("commands")}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors duration-150 ${
                  setupMode === "commands"
                    ? "bg-ph-primary text-ph-on-primary"
                    : "text-ph-muted hover:text-ph-text"
                }`}
              >
                <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Setup Commands</span>
              </button>
              <button
                type="button"
                aria-pressed={setupMode === "prompt"}
                onClick={() => setSetupMode("prompt")}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors duration-150 ${
                  setupMode === "prompt"
                    ? "bg-ph-primary text-ph-on-primary"
                    : "text-ph-muted hover:text-ph-text"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Init Prompt</span>
              </button>
            </div>
            <p className="px-1 text-xs font-medium text-ph-muted">
              {setupMode === "commands"
                ? "Run terminal steps manually in sequence."
                : "Paste this prompt into your AI coding agent to scaffold automatically."}
            </p>
          </div>

          {setupMode === "commands" ? (
            <SetupCommandsPanel
              blocks={setupBlocks}
              completedSignatures={completedSignatures}
              onCompleteStep={handleCompleteStep}
              onToggleStep={handleToggleStep}
              onCompleteAll={handleCompleteAll}
              onResetSteps={() => setCompletedSignatures({})}
            />
          ) : (
            <CodeBlock
              label="Project Initialization Prompt"
              language="markdown"
              variant="prompt"
              content={output.initPrompt}
              onCopySuccess={() => markTabCopied("setup")}
            />
          )}
        </div>
      )}

      {activeTab === "meta" && (
        <div
          id={`${baseId}-panel-meta`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-meta`}
          className="space-y-3"
        >
          <p className="text-sm text-ph-muted">
            Paste this prompt after scaffolding to generate your project{" "}
            <code className="font-mono text-xs text-ph-text">AGENTS.md</code>{" "}
            rulebook.
          </p>
          <CodeBlock
            label="Master Meta-Prompt (AGENTS.md)"
            language="markdown"
            variant="prompt"
            content={output.metaPrompt}
            onCopySuccess={() => markTabCopied("meta")}
          />
        </div>
      )}

      {activeTab === "daily" && (
        <div
          id={`${baseId}-panel-daily`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-daily`}
        >
          <DailyCommandsTable commands={dailyCommands} />
        </div>
      )}
    </section>
  );
}
