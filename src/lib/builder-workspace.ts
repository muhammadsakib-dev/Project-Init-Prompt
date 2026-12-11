"use client";

import { useCallback, useMemo } from "react";
import { generateBuilderOutput } from "@/lib/generators";
import { useStoredState } from "@/lib/storage";
import { DEFAULT_SETUP_CONFIG } from "@/registry";
import type { ProjectSetupConfig, WizardStepId } from "@/types";

export const BUILDER_STORAGE_KEY = "prompt-hub.builder.v3";

export interface BuilderWorkspaceState {
  config: ProjectSetupConfig;
  step: WizardStepId;
  updatedAt?: string;
}

const DEFAULT_WORKSPACE: BuilderWorkspaceState = {
  config: DEFAULT_SETUP_CONFIG,
  step: "foundation",
};

function normalizeWorkspace(raw: BuilderWorkspaceState): BuilderWorkspaceState {
  return {
    ...raw,
    config: {
      ...DEFAULT_SETUP_CONFIG,
      ...raw.config,
      nextjs: {
        ...DEFAULT_SETUP_CONFIG.nextjs,
        ...raw.config?.nextjs,
      },
      reactVite: {
        ...DEFAULT_SETUP_CONFIG.reactVite,
        ...raw.config?.reactVite,
      },
      vueNuxt: {
        ...DEFAULT_SETUP_CONFIG.vueNuxt,
        ...raw.config?.vueNuxt,
      },
      shadcn: {
        ...DEFAULT_SETUP_CONFIG.shadcn,
        ...raw.config?.shadcn,
      },
      googleFont: {
        ...DEFAULT_SETUP_CONFIG.googleFont,
        ...raw.config?.googleFont,
      },
      docker: {
        ...DEFAULT_SETUP_CONFIG.docker,
        ...raw.config?.docker,
      },
    },
  };
}

export function useBuilderWorkspace() {
  const [rawWorkspace, setStored] = useStoredState<BuilderWorkspaceState>(
    BUILDER_STORAGE_KEY,
    DEFAULT_WORKSPACE,
  );

  const workspace = useMemo(
    () => normalizeWorkspace(rawWorkspace),
    [rawWorkspace],
  );

  const setWorkspace = useCallback(
    (
      updater:
        | BuilderWorkspaceState
        | ((prev: BuilderWorkspaceState) => BuilderWorkspaceState),
    ) => {
      setStored((prev) => {
        const normalizedPrev = normalizeWorkspace(prev);
        const next =
          typeof updater === "function" ? updater(normalizedPrev) : updater;
        return {
          ...normalizeWorkspace(next),
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [setStored],
  );

  const loadConfig = useCallback(
    (config: ProjectSetupConfig, step: WizardStepId = "framework-cli") => {
      setWorkspace({ config, step });
    },
    [setWorkspace],
  );

  const resetWorkspace = useCallback(() => {
    setStored(DEFAULT_WORKSPACE);
  }, [setStored]);

  return { workspace, setWorkspace, loadConfig, resetWorkspace };
}

export function useBuilderOutput() {
  const { workspace } = useBuilderWorkspace();
  const output = useMemo(
    () => generateBuilderOutput(workspace.config),
    [workspace.config],
  );
  return { config: workspace.config, output, workspace };
}
