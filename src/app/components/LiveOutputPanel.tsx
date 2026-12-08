"use client";

import { Check, FolderTree } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CodeBlock, StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildSetupCommandBlocks, type ShellFormat } from "@/lib/setup-blocks";
import type {
  CustomizeSelections,
  CustomPackageManager,
  DailyCommandsData,
  GeneratedCustomizeOutput,
} from "@/types";
import { AgentsOutputPanel } from "./AgentsOutputPanel";
import { DailyCommandsTable } from "./DailyCommandsTable";
import { FeaturePromptsPanel } from "./FeaturePromptsPanel";
import { PackageAuditDialog } from "./PackageAuditDialog";
import { SetupCommandsPanel } from "./SetupCommandsPanel";
import { type SetupMode, SetupModeSwitch } from "./SetupModeSwitch";

type OutputTab = "setup" | "meta" | "prompts" | "daily";

const OUTPUT_TABS: { id: OutputTab; shortcut: string; label: string }[] = [
  { id: "setup", shortcut: "1", label: "Setup" },
  { id: "meta", shortcut: "2", label: "AGENTS.md" },
  { id: "prompts", shortcut: "3", label: "Prompts" },
  { id: "daily", shortcut: "4", label: "Daily" },
];

interface LiveOutputPanelProps {
  selections: CustomizeSelections;
  output: GeneratedCustomizeOutput;
  dailyCommands: DailyCommandsData;
  packageManager: CustomPackageManager;
}

export function LiveOutputPanel({
  selections,
  output,
  dailyCommands,
  packageManager,
}: LiveOutputPanelProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>("setup");
  const [setupMode, setSetupMode] = useState<SetupMode>("commands");
  const [shellFormat, setShellFormat] = useState<ShellFormat>("bash");
  const [showTree, setShowTree] = useState(false);
  const [copiedTabs, setCopiedTabs] = useState<OutputTab[]>([]);
  const [completedSignatures, setCompletedSignatures] = useState<
    Record<string, string>
  >({});

  const setupBlocks = useMemo(
    () => buildSetupCommandBlocks(output, shellFormat),
    [output, shellFormat],
  );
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
      if (matched) setActiveTab(matched.id);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <Card
      id="live-output"
      className="gap-4 bg-ph-glass p-4 backdrop-blur-sm sm:p-5"
    >
      <CardHeader className="space-y-2.5 p-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle
              id="live-output-heading"
              className="text-[15px] font-semibold tracking-tight"
            >
              Live Output
            </CardTitle>
            <span className="font-mono text-xs text-muted-foreground">
              · {output.stackBadges.length} tools
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <PackageAuditDialog packages={output.verifiedPackages} />

            <Button
              type="button"
              variant={showTree ? "secondary" : "outline"}
              size="sm"
              aria-expanded={showTree}
              onClick={() => setShowTree((prev) => !prev)}
              className={`h-8 text-xs ${
                showTree
                  ? "border-primary/40 bg-accent text-accent-foreground"
                  : "bg-card/80 text-muted-foreground hover:text-foreground"
              }`}
            >
              <FolderTree className="size-3.5" aria-hidden="true" />
              <span>{showTree ? "Hide Tree" : "Tree"}</span>
            </Button>
          </div>
        </div>

        <StackBadgeList items={output.stackBadges} maxVisible={5} />

        {showTree && (
          <div className="pt-1">
            <CodeBlock
              label="folder-structure.txt"
              language="tree"
              variant="command"
              downloadName="folder-structure.txt"
              content={output.folderTree}
            />
          </div>
        )}
      </CardHeader>

      <Separator className="opacity-75" />

      <CardContent className="p-0">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as OutputTab)}
          className="space-y-3.5"
        >
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4">
            {OUTPUT_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              const isCopied = copiedTabs.includes(tab.id);
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="min-h-[36px] gap-1.5 text-xs data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-transparent dark:data-active:bg-primary dark:data-active:text-primary-foreground"
                >
                  <span>{tab.label}</span>
                  {tab.id === "setup" && (
                    <Badge
                      variant="secondary"
                      className={`h-4 rounded-full px-1.5 font-mono text-[10px] tabular-nums ${
                        selected
                          ? "bg-white/20 text-white"
                          : "bg-card text-muted-foreground"
                      }`}
                    >
                      {doneCount}/{setupBlocks.length}
                    </Badge>
                  )}
                  {isCopied && (
                    <Check className="size-3 shrink-0" aria-hidden="true" />
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value="setup" className="space-y-3.5">
            <SetupModeSwitch mode={setupMode} onChange={setSetupMode} />

            {setupMode === "commands" ? (
              <SetupCommandsPanel
                selections={selections}
                output={output}
                blocks={setupBlocks}
                shellFormat={shellFormat}
                onShellFormatChange={setShellFormat}
                completedSignatures={completedSignatures}
                onCompleteStep={handleCompleteStep}
                onToggleStep={handleToggleStep}
                onCompleteAll={handleCompleteAll}
                onResetSteps={() => setCompletedSignatures({})}
              />
            ) : (
              <CodeBlock
                label="init-prompt.md"
                language="markdown"
                variant="prompt"
                downloadName="init-prompt.md"
                content={output.initPrompt}
                onCopySuccess={() => markTabCopied("setup")}
              />
            )}
          </TabsContent>

          <TabsContent value="meta">
            <AgentsOutputPanel
              directFiles={output.directAgentsFiles}
              metaPrompt={output.metaPrompt}
              onCopySuccess={() => markTabCopied("meta")}
            />
          </TabsContent>

          <TabsContent value="prompts">
            <FeaturePromptsPanel
              prompts={output.featurePrompts}
              onCopySuccess={() => markTabCopied("prompts")}
            />
          </TabsContent>

          <TabsContent value="daily">
            <DailyCommandsTable
              commands={dailyCommands}
              packageManager={packageManager}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
