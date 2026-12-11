"use client";

import {
  Bot,
  Copy,
  LayoutTemplate,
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
import { buildAllInOneScript, type ShellFormat } from "@/lib/installer-scripts";
import { toggleTheme } from "@/lib/theme";
import { toast } from "@/lib/toast";
import { useUiPreferences } from "@/lib/ui-preferences";
import { BUILTIN_TEMPLATES } from "@/registry";
import { NAV_ITEMS } from "./nav-items";

export interface PaletteCommand {
  id: string;
  group: "Navigate" | "Actions" | "Templates";
  label: string;
  hint?: string;
  keywords: string;
  icon: LucideIcon;
  run: () => void;
}

export function usePaletteCommands(): PaletteCommand[] {
  const router = useRouter();
  const { workspace, setWorkspace, loadConfig, resetWorkspace } =
    useBuilderWorkspace();
  const [, setPrefs] = useUiPreferences();

  return useMemo(() => {
    const copyText = async (text: string, title: string) => {
      const ok = await copyTextToClipboard(text);
      toast(ok ? title : "Copy failed", { variant: ok ? "success" : "error" });
    };

    const copyPrompt = (scope: "full" | "rules") => {
      const output = generateBuilderOutput(workspace.config);
      void copyText(
        scope === "full"
          ? output.agentMasterPrompt
          : output.agentRulesOnlyPrompt,
        scope === "full"
          ? "Full bootstrap prompt copied"
          : "Structure & rules prompt copied",
      );
    };

    const copyScript = (shell: ShellFormat) => {
      const output = generateBuilderOutput(workspace.config);
      const script = buildAllInOneScript(workspace.config, output, shell, {
        fromInstallerFolder: false,
      });
      void copyText(
        script,
        shell === "powershell" ? "setup-all.ps1 copied" : "setup-all.sh copied",
      );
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
        id: "copy-full-prompt",
        group: "Actions",
        label: "Copy full bootstrap prompt",
        hint: workspace.config.projectName,
        keywords: "agent prompt ai bootstrap copy",
        icon: Bot,
        run: () => copyPrompt("full"),
      },
      {
        id: "copy-rules-prompt",
        group: "Actions",
        label: "Copy structure & rules prompt",
        keywords: "agent prompt rules agents.md copy existing",
        icon: Bot,
        run: () => copyPrompt("rules"),
      },
      {
        id: "copy-ps1",
        group: "Actions",
        label: "Copy setup script (PowerShell)",
        keywords: "script windows ps1 terminal install copy",
        icon: SquareTerminal,
        run: () => copyScript("powershell"),
      },
      {
        id: "copy-sh",
        group: "Actions",
        label: "Copy setup script (Bash)",
        keywords: "script mac linux sh bash terminal install copy",
        icon: Copy,
        run: () => copyScript("bash"),
      },
      {
        id: "open-review",
        group: "Actions",
        label: "Review configuration & generate",
        keywords: "summary launchpad review export generate",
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

    const templates: PaletteCommand[] = BUILTIN_TEMPLATES.map((tpl) => ({
      id: `tpl-${tpl.id}`,
      group: "Templates",
      label: tpl.name,
      hint: tpl.summary,
      keywords: `${tpl.name} ${tpl.summary} template preset use`,
      icon: LayoutTemplate,
      run: () => {
        loadConfig(tpl.config);
        toast(`Loaded “${tpl.name}”`, {
          description: "Continue customizing in the Setup Builder.",
        });
        router.push("/builder");
      },
    }));

    return [...navigate, ...actions, ...templates];
  }, [
    router,
    workspace.config,
    setWorkspace,
    loadConfig,
    resetWorkspace,
    setPrefs,
  ]);
}
