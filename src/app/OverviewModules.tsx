"use client";

import {
  BookOpen,
  FileText,
  FolderTree,
  SlidersHorizontal,
  SquareTerminal,
} from "lucide-react";
import Link from "next/link";

const WORKSPACE_AREAS = [
  {
    href: "/builder",
    title: "Setup Builder",
    description:
      "4-step wizard for Next.js or React (Vite) with your preferred stack defaults.",
    icon: SlidersHorizontal,
  },
  {
    href: "/files",
    title: "Generated Files",
    description:
      "Inspect manual commands, AGENTS.md, Biome/shadcn configs, and .env.example files.",
    icon: FolderTree,
  },
  {
    href: "/prompts",
    title: "AGENTS.md Rules",
    description:
      "Copy ready-to-drop AGENTS.md files packed with clean-code and architecture rules.",
    icon: FileText,
  },
  {
    href: "/commands",
    title: "Daily Commands",
    description:
      "Categorized terminal commands for dev, build, lint, type-check, and Git.",
    icon: SquareTerminal,
  },
  {
    href: "/docs",
    title: "Documentation",
    description:
      "Workflow reference, URL sharing, auto-reconciliation, and keyboard shortcuts.",
    icon: BookOpen,
  },
] as const;

export function OverviewModules() {
  return (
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
  );
}
