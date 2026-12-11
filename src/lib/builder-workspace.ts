"use client";

import { useCallback, useMemo } from "react";
import { generateBuilderOutput } from "@/lib/generators";
import { reconcileSetupConfig } from "@/lib/reconcile-config";
import { useStoredState } from "@/lib/storage";
import { DEFAULT_SETUP_CONFIG } from "@/registry";
import type {
  DatabaseId,
  PaymentProviderId,
  ProjectSetupConfig,
  WizardStepId,
} from "@/types";

export const BUILDER_STORAGE_KEY = "prompt-hub.builder.v4";

export interface BuilderWorkspaceState {
  config: ProjectSetupConfig;
  step: WizardStepId;
  updatedAt?: string;
}

const DEFAULT_WORKSPACE: BuilderWorkspaceState = {
  config: DEFAULT_SETUP_CONFIG,
  step: "foundation",
};

const VALID_STEPS = new Set<WizardStepId>([
  "foundation",
  "framework-cli",
  "ui-data",
  "features-ops",
  "summary",
]);

function normalizeWorkspace(raw: BuilderWorkspaceState): BuilderWorkspaceState {
  const rawFw = raw.config?.framework as string | undefined;
  const framework =
    rawFw === "nextjs" || rawFw === "react-vite"
      ? rawFw
      : DEFAULT_SETUP_CONFIG.framework;
  const rawBackend = raw.config?.backend as string | undefined;
  const backend =
    rawBackend === "frontend-only" || rawBackend === "express-ts"
      ? rawBackend
      : DEFAULT_SETUP_CONFIG.backend;
  const rawDb = raw.config?.database as string | undefined;
  const database: DatabaseId =
    rawDb === "none" || rawDb === "mongodb-mongoose"
      ? rawDb
      : DEFAULT_SETUP_CONFIG.database;
  const rawPayments = Array.isArray(raw.config?.paymentProviders)
    ? raw.config.paymentProviders.filter(
        (p): p is PaymentProviderId => p === "stripe" || p === "sslcommerz",
      )
    : DEFAULT_SETUP_CONFIG.paymentProviders;

  const step = VALID_STEPS.has(raw.step) ? raw.step : "foundation";

  const merged: ProjectSetupConfig = {
    ...DEFAULT_SETUP_CONFIG,
    ...raw.config,
    framework,
    backend,
    database,
    paymentProviders: rawPayments,
    tailwind: true,
    nextjs: {
      ...DEFAULT_SETUP_CONFIG.nextjs,
      ...raw.config?.nextjs,
    },
    reactVite: {
      ...DEFAULT_SETUP_CONFIG.reactVite,
      ...raw.config?.reactVite,
    },
    shadcn: {
      ...DEFAULT_SETUP_CONFIG.shadcn,
      ...raw.config?.shadcn,
    },
    googleFont: {
      ...DEFAULT_SETUP_CONFIG.googleFont,
      ...raw.config?.googleFont,
    },
  };

  return {
    ...raw,
    step,
    config: reconcileSetupConfig(merged, {}).config,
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

  const resetWorkspace = useCallback(() => {
    setStored(DEFAULT_WORKSPACE);
  }, [setStored]);

  return { workspace, setWorkspace, resetWorkspace };
}

export function useBuilderOutput() {
  const { workspace } = useBuilderWorkspace();
  const output = useMemo(
    () => generateBuilderOutput(workspace.config),
    [workspace.config],
  );
  return { config: workspace.config, output, workspace };
}
