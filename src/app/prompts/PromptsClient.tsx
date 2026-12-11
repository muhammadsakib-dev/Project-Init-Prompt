"use client";

import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CodePreview, PageHeader, StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

function PromptStats({ content }: { content: string }) {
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
  const [activeTab, setActiveTab] = useState("bootstrap");
  const [selectedFeatureId, setSelectedFeatureId] = useState(
    output.featurePrompts[0]?.id ?? "",
  );

  const activeFeature =
    output.featurePrompts.find((item) => item.id === selectedFeatureId) ??
    output.featurePrompts[0] ??
    null;

  const primaryContent =
    activeTab === "bootstrap"
      ? output.agentMasterPrompt
      : activeTab === "rules"
        ? output.agentRulesOnlyPrompt
        : (activeFeature?.content ?? "");

  const { copyState, triggerCopy } = useCopyAction(
    primaryContent,
    undefined,
    activeTab === "bootstrap"
      ? "Full bootstrap prompt copied"
      : activeTab === "rules"
        ? "Structure & rules prompt copied"
        : "Feature prompt copied",
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outputs"
        title="Agent Prompts"
        description={`Focused, single-paste prompts generated from your ${config.projectName} configuration.`}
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
              disabled={!primaryContent}
              className="gap-1.5"
            >
              {copyState === "copied" ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {copyState === "copied" ? "Copied" : "Copy active prompt"}
              </span>
            </Button>
          </>
        }
      />

      <StackBadgeList items={output.stackBadges} maxVisible={8} />

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="bootstrap" className="gap-1.5">
            <Bot className="size-3.5" aria-hidden="true" />
            <span>Full Bootstrap Prompt</span>
          </TabsTrigger>
          <TabsTrigger value="rules" className="gap-1.5">
            <FileText className="size-3.5" aria-hidden="true" />
            <span>Structure &amp; Rules Only</span>
          </TabsTrigger>
          {output.featurePrompts.length > 0 ? (
            <TabsTrigger value="features" className="gap-1.5">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>
                Day-2 Feature Prompts ({output.featurePrompts.length})
              </span>
            </TabsTrigger>
          ) : null}
        </TabsList>

        <TabsContent value="bootstrap" className="space-y-4">
          <PromptStats content={output.agentMasterPrompt} />
          <CodePreview
            filename="bootstrap-prompt.md"
            language="markdown"
            description="Complete greenfield prompt combining CLI scaffold, dependency installs, config files, .env.example, folder tree, and AGENTS.md."
            content={output.agentMasterPrompt}
          />
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <PromptStats content={output.agentRulesOnlyPrompt} />
          <CodePreview
            filename="structure-rules-prompt.md"
            language="markdown"
            description="Use in an already-scaffolded repository to enforce directory structure, configs, and AGENTS.md rules without re-running create commands."
            content={output.agentRulesOnlyPrompt}
          />
        </TabsContent>

        {activeFeature ? (
          <TabsContent value="features" className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {output.featurePrompts.map((item) => {
                const selected = item.id === activeFeature.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFeatureId(item.id)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors",
                      selected
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-card text-muted-foreground hover:bg-elevated hover:text-foreground",
                    )}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <Badge
                variant="outline"
                className="ml-auto font-mono text-[11px]"
              >
                {activeFeature.filename}
              </Badge>
            </div>

            <PromptStats content={activeFeature.content} />
            <CodePreview
              filename={activeFeature.filename}
              language="markdown"
              description={activeFeature.description}
              content={activeFeature.content}
            />
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  );
}
