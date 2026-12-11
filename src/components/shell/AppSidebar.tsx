"use client";

import { PanelLeftClose, PanelLeftOpen, Terminal } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBuilderWorkspace } from "@/lib/builder-workspace";
import { useUiPreferences } from "@/lib/ui-preferences";
import { cn } from "@/lib/utils";
import { getFrameworkMeta } from "@/registry";
import { SidebarNav } from "./SidebarNav";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
        <Terminal className="size-3.5" aria-hidden="true" />
      </span>
      {compact ? (
        <span className="sr-only">Prompt Hub</span>
      ) : (
        <span className="truncate text-sm font-semibold tracking-tight text-foreground">
          Prompt Hub
        </span>
      )}
    </Link>
  );
}

function ActiveProjectCard({ collapsed }: { collapsed: boolean }) {
  const { workspace } = useBuilderWorkspace();
  const fw = getFrameworkMeta(workspace.config.framework);

  if (collapsed) return null;

  return (
    <Link
      href="/builder"
      className="block rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:border-ph-border-strong"
    >
      <p className="text-[11px] font-medium text-muted-foreground">
        Active configuration
      </p>
      <p className="mt-0.5 truncate font-mono text-xs font-medium text-foreground">
        {workspace.config.projectName}
      </p>
      <p className="truncate text-[11px] text-muted-foreground">
        {fw.label} · {workspace.config.packageManager}
      </p>
    </Link>
  );
}

export function AppSidebar() {
  const [prefs, setPrefs] = useUiPreferences();
  const collapsed = prefs.sidebarCollapsed;
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 60 : 248 }}
      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-sidebar lg:flex"
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-border px-3",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <BrandMark compact={collapsed} />
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto px-2 py-4">
        <SidebarNav collapsed={collapsed} />
      </div>

      <div className="space-y-2 border-t border-border p-2">
        <ActiveProjectCard collapsed={collapsed} />
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setPrefs((prev) => ({
                    ...prev,
                    sidebarCollapsed: !prev.sidebarCollapsed,
                  }))
                }
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                className={cn(
                  "h-8 w-full text-muted-foreground",
                  collapsed ? "justify-center px-0" : "justify-start",
                )}
              />
            }
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="size-4" aria-hidden="true" />
                <span>Collapse</span>
              </>
            )}
          </TooltipTrigger>
          <TooltipContent side="right">{toggleLabel}</TooltipContent>
        </Tooltip>
      </div>
    </motion.aside>
  );
}
