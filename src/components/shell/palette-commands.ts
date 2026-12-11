"use client";

import {
  FileText,
  type LucideIcon,
  Moon,
  PanelLeft,
  RotateCcw,
  Sparkles,
  SquareTerminal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useBuilderWorkspace } from "@/lib/builder-workspace";
import { copyTextToClipboard } from "@/lib/clipboard";
import { generateBuilderOutput } from "@/lib/generators";
import { toggleTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { useUiPreferences } from "@/lib/ui-preferences";
import { NAV_ITEMS } from "./nav-items";

export interface PaletteCommand {
  id: string;
  group: "Navigate" | "Actions";
  label: string;
  hint?: string;
  keywords: string;
  icon: LucideIcon;
  run: () => void;
}

export function usePaletteCommands(): PaletteCommand[] {
  const router = useRouter();
  const { workspace, setWorkspace, resetWorkspace } = useBuilderWorkspace();
  const [, setPrefs] = useUiPreferences();

  return useMemo(() => {
    const copyText = async (text: string, title: string) => {
      const ok = await copyTextToClipboard(text);
      toast(ok ? title : "Copy failed", { variant: ok ? "success" : "error" });
    };

    const copyManualCommands = () => {
      const output = generateBuilderOutput(workspace.config);
      void copyText(output.manualCommandsText, "Manual commands copied");
    };

    const copyAgentsMd = () => {
      const output = generateBuilderOutput(workspace.config);
      const content = output.directAgentsFiles
        .map((file) =>
          output.directAgentsFiles.length > 1
            ? `<!-- ${file.filename} -->\n${file.content}`
            : file.content,
        )
        .join("\n\n---\n\n");
      void copyText(content, "AGENTS.md copied");
    };

    const navigate: PaletteCommand[] = NAV_ITEMS.map((item) => ({
      id: `nav-${item.href}`,
      group: "Navigate",
      label: item.label,
      hint: item.description,
      keywords: `${item.label} ${item.description} go open page`,
      icon: item.icon,
      run: () => router.push(item.href),
    }));

    const actions: PaletteCommand[] = [
      {
        id: "copy-manual-commands",
        group: "Actions",
        label: "Copy manual setup commands",
        hint: workspace.config.projectName,
        keywords: "cli terminal manual install commands copy",
        icon: SquareTerminal,
        run: copyManualCommands,
      },
      {
        id: "copy-agents-md",
        group: "Actions",
        label: "Copy AGENTS.md (clean code rules)",
        hint: workspace.config.projectName,
        keywords: "agents.md rules clean code conventions copy",
        icon: FileText,
        run: copyAgentsMd,
      },
      {
        id: "open-output",
        group: "Actions",
        label: "View manual commands & AGENTS.md",
        keywords: "summary output review commands agents.md",
        icon: Sparkles,
        run: () => {
          setWorkspace((prev) => ({ ...prev, step: "summary" }));
          router.push("/builder");
        },
      },
      {
        id: "toggle-theme",
        group: "Actions",
        label: "Toggle light / dark theme",
        keywords: "theme dark light mode appearance",
        icon: Moon,
        run: () => toggleTheme(),
      },
      {
        id: "toggle-sidebar",
        group: "Actions",
        label: "Toggle sidebar",
        keywords: "sidebar collapse expand navigation",
        icon: PanelLeft,
        run: () =>
          setPrefs((prev) => ({
            ...prev,
            sidebarCollapsed: !prev.sidebarCollapsed,
          })),
      },
      {
        id: "reset-builder",
        group: "Actions",
        label: "Reset builder configuration",
        keywords: "reset default clear start over",
        icon: RotateCcw,
        run: () => {
          resetWorkspace();
          toast("Builder reset to defaults", { variant: "info" });
        },
      },
    ];

    return [...navigate, ...actions];
  }, [router, workspace.config, setWorkspace, resetWorkspace, setPrefs]);
}
