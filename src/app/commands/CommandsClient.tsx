"use client";

import { Check, Copy, Search, SlidersHorizontal, Terminal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import {
  buildCategorizedCommands,
  COMMAND_CATEGORIES,
  type CommandCategory,
  type TerminalCommandItem,
} from "./components";

function CommandRow({ item }: { item: TerminalCommandItem }) {
  const { copyState, triggerCopy } = useCopyAction(
    item.command,
    undefined,
    `Copied: ${item.title}`,
  );

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4">
      <div className="space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[13.5px] font-medium text-foreground">
            {item.title}
          </h3>
          {item.scope ? (
            <Badge variant="outline" className="font-mono text-[10.5px]">
              {item.scope}
            </Badge>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">{item.description}</p>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-lg border border-ph-code-border bg-ph-code-bg px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
          <Terminal
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <code className="font-mono text-xs whitespace-nowrap text-ph-code-text">
            {item.command}
          </code>
        </div>
        <Button
          type="button"
          variant={copyState === "copied" ? "default" : "ghost"}
          size="xs"
          onClick={triggerCopy}
          aria-label={`Copy ${item.title}`}
          className="shrink-0 gap-1"
        >
          {copyState === "copied" ? (
            <Check className="size-3" aria-hidden="true" />
          ) : (
            <Copy className="size-3" aria-hidden="true" />
          )}
          <span>{copyState === "copied" ? "Copied" : "Copy"}</span>
        </Button>
      </div>
    </div>
  );
}

export function CommandsClient() {
  const { config } = useBuilderOutput();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CommandCategory | "All">(
    "All",
  );

  const commands = useMemo(() => buildCategorizedCommands(config), [config]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return commands.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (!needle) return true;
      return `${item.title} ${item.description} ${item.command} ${item.category}`
        .toLowerCase()
        .includes(needle);
    });
  }, [commands, query, activeCategory]);

  const visibleCategories = COMMAND_CATEGORIES.filter((cat) =>
    filtered.some((item) => item.category === cat),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Outputs"
        title="Daily Commands"
        description={`Terminal commands tailored to ${config.projectName} (${config.packageManager}, ${config.linter}, ${config.deployTarget}).`}
        actions={
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/builder" />}
            className="gap-1.5"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>Change stack</span>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands…"
            aria-label="Search commands"
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", ...COMMAND_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "h-8 rounded-md border px-2.5 text-xs font-medium transition-colors",
                activeCategory === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {visibleCategories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-xs text-muted-foreground">
          No commands match “{query}”.
        </div>
      ) : (
        <div className="space-y-8">
          {visibleCategories.map((category) => {
            const group = filtered.filter((item) => item.category === category);
            return (
              <section key={category} className="space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <h2 className="text-sm font-semibold text-foreground">
                    {category}
                  </h2>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {group.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {group.map((item) => (
                    <CommandRow key={item.id} item={item} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
