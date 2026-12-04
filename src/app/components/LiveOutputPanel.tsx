"use client";

import { useId, useState } from "react";
import { CodeBlock, StackBadgeList } from "@/components";
import type { DailyCommandsData, GeneratedCustomizeOutput } from "@/types";
import { DailyCommandsTable } from "./DailyCommandsTable";

type OutputTab = "commands" | "init" | "meta" | "daily";

const OUTPUT_TABS: { id: OutputTab; label: string }[] = [
  { id: "commands", label: "1. Setup Commands" },
  { id: "init", label: "2. Init Prompt" },
  { id: "meta", label: "3. AGENTS.md" },
  { id: "daily", label: "4. Daily Commands" },
];

interface LiveOutputPanelProps {
  output: GeneratedCustomizeOutput;
  dailyCommands: DailyCommandsData;
}

export function LiveOutputPanel({
  output,
  dailyCommands,
}: LiveOutputPanelProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>("commands");
  const baseId = useId();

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
        <div className="flex items-center justify-between gap-2">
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
        <StackBadgeList items={output.stackBadges} />
      </div>

      <div
        role="tablist"
        aria-label="Generated output tabs"
        onKeyDown={handleTabKeyDown}
        className="grid grid-cols-2 gap-1.5 rounded-lg border border-ph-border bg-ph-bg p-1 sm:grid-cols-4"
      >
        {OUTPUT_TABS.map((tab) => {
          const selected = activeTab === tab.id;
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
              className={`min-h-[44px] rounded-md px-2.5 text-xs font-semibold transition-colors duration-150 ${
                selected
                  ? "bg-ph-primary text-ph-on-primary"
                  : "text-ph-muted hover:text-ph-text"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "commands" && (
        <div
          id={`${baseId}-panel-commands`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-commands`}
          className="space-y-4"
        >
          <p className="text-sm text-ph-muted">
            Copy and run these terminal commands in sequence to scaffold the
            project manually.
          </p>
          <CodeBlock
            label="Frontend Setup Commands"
            language="bash"
            variant="command"
            content={output.frontendCommand}
          />
          {output.frontendEnvExample && (
            <CodeBlock
              label={
                output.backendCommand
                  ? "frontend/.env.example"
                  : ".env.example (Frontend)"
              }
              language="dotenv"
              variant="command"
              content={output.frontendEnvExample}
            />
          )}
          {output.backendCommand && (
            <CodeBlock
              label="Backend Setup Commands (Express + TS)"
              language="bash"
              variant="command"
              content={output.backendCommand}
            />
          )}
          {output.backendEnvExample && (
            <CodeBlock
              label="backend/.env.example"
              language="dotenv"
              variant="command"
              content={output.backendEnvExample}
            />
          )}
        </div>
      )}

      {activeTab === "init" && (
        <div
          id={`${baseId}-panel-init`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-init`}
          className="space-y-3"
        >
          <p className="text-sm text-ph-muted">
            Paste this prompt into your AI coding agent chat to initialize the
            project automatically.
          </p>
          <CodeBlock
            label="Project Initialization Prompt"
            language="markdown"
            variant="prompt"
            content={output.initPrompt}
          />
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
