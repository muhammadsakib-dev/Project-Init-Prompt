"use client";

import {
  BookOpen,
  Bot,
  FolderTree,
  LayoutTemplate,
  SlidersHorizontal,
  SquareTerminal,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BUILTIN_TEMPLATES } from "@/registry";
import type { ProjectSetupConfig } from "@/types";

const WORKSPACE_AREAS = [
  {
    href: "/builder",
    title: "Setup Builder",
    description:
      "5-step wizard for Next.js, React (Vite), or Nuxt with auto-reconciled stack choices.",
    icon: SlidersHorizontal,
  },
  {
    href: "/files",
    title: "Generated Files",
    description:
      "Inspect AGENTS.md, Dockerfiles, Biome/shadcn configs, .env.example, and setup scripts.",
    icon: FolderTree,
  },
  {
    href: "/prompts",
    title: "Agent Prompts",
    description:
      "Copy unified bootstrap prompts or rules-only prompts with character and token estimates.",
    icon: Bot,
  },
  {
    href: "/commands",
    title: "Daily Commands",
    description:
      "Categorized terminal commands for dev, build, lint, test, git, and deployment.",
    icon: SquareTerminal,
  },
  {
    href: "/templates",
    title: "Templates Hub",
    description:
      "Start from curated blueprints or your locally saved JSON-exportable stacks.",
    icon: LayoutTemplate,
  },
  {
    href: "/docs",
    title: "Documentation",
    description:
      "Architecture reference, URL sharing, folder export, and workflow conventions.",
    icon: BookOpen,
  },
] as const;

export function OverviewBlueprintsAndModules({
  onUseTemplate,
}: {
  onUseTemplate: (name: string, config: ProjectSetupConfig) => void;
}) {
  const featuredTemplates = BUILTIN_TEMPLATES.slice(0, 3);

  return (
    <>
      <section aria-labelledby="quick-templates-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="quick-templates-heading"
            className="text-sm font-semibold text-foreground"
          >
            Starter blueprints
          </h2>
          <Link
            href="/templates"
            className="text-xs font-medium text-primary hover:underline"
          >
            All {BUILTIN_TEMPLATES.length} templates
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {featuredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-ph-border-strong"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {tpl.order}
                  </span>
                  {tpl.recommended ? (
                    <Badge variant="secondary" className="text-[10px]">
                      Recommended
                    </Badge>
                  ) : null}
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  {tpl.name}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {tpl.description}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="truncate font-mono text-[11px] text-muted-foreground">
                  {tpl.config.framework} · {tpl.config.packageManager}
                </span>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onUseTemplate(tpl.name, tpl.config)}
                >
                  Use template
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="workspace-areas-heading" className="space-y-3">
        <h2
          id="workspace-areas-heading"
          className="text-sm font-semibold text-foreground"
        >
          Workspace modules
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORKSPACE_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.href}
                href={area.href}
                className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-ph-border-strong"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-foreground group-hover:text-primary">
                    {area.title}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {area.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
