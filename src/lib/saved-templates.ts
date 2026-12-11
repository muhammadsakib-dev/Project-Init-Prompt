"use client";

import { useCallback } from "react";
import { reconcileSetupConfig } from "@/lib/reconcile-config";
import { useStoredState } from "@/lib/storage";
import { DEFAULT_SETUP_CONFIG } from "@/registry";
import type { ProjectSetupConfig, SavedUserTemplate } from "@/types";

const STORAGE_KEY = "prompt-hub.user-templates.v1";

interface StoredTemplatesEnvelope {
  items: SavedUserTemplate[];
}

export function useSavedTemplates() {
  const [state, setState] = useStoredState<StoredTemplatesEnvelope>(
    STORAGE_KEY,
    {
      items: [],
    },
  );

  const saveTemplate = useCallback(
    (name: string, summary: string, config: ProjectSetupConfig) => {
      const cleanName = name.trim() || config.projectName || "Custom Stack";
      const entry: SavedUserTemplate = {
        id: `tpl-${Date.now().toString(36)}`,
        name: cleanName,
        summary,
        createdAt: new Date().toISOString(),
        config,
      };
      setState((prev) => ({
        items: [entry, ...prev.items].slice(0, 24),
      }));
      return entry;
    },
    [setState],
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      setState((prev) => ({
        items: prev.items.filter((item) => item.id !== id),
      }));
    },
    [setState],
  );

  const importTemplates = useCallback(
    (rawJson: string): number => {
      const parsed = JSON.parse(rawJson) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : parsed &&
            typeof parsed === "object" &&
            Array.isArray((parsed as { items?: unknown }).items)
          ? (parsed as { items: unknown[] }).items
          : [];

      const valid: SavedUserTemplate[] = [];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const rec = item as Record<string, unknown>;
        if (typeof rec.name !== "string" || !rec.config) continue;
        const reconciled = reconcileSetupConfig(
          DEFAULT_SETUP_CONFIG,
          rec.config as Partial<ProjectSetupConfig>,
        ).config;
        valid.push({
          id:
            typeof rec.id === "string"
              ? rec.id
              : `tpl-${Date.now().toString(36)}-${valid.length}`,
          name: rec.name.trim().slice(0, 80) || reconciled.projectName,
          summary:
            typeof rec.summary === "string"
              ? rec.summary.slice(0, 140)
              : `${reconciled.framework} · ${reconciled.packageManager}`,
          createdAt:
            typeof rec.createdAt === "string"
              ? rec.createdAt
              : new Date().toISOString(),
          config: reconciled,
        });
      }

      if (valid.length > 0) {
        setState((prev) => {
          const existingIds = new Set(prev.items.map((i) => i.id));
          const merged = [
            ...valid.filter((v) => !existingIds.has(v.id)),
            ...prev.items,
          ].slice(0, 24);
          return { items: merged };
        });
      }
      return valid.length;
    },
    [setState],
  );

  return {
    savedTemplates: state.items,
    saveTemplate,
    deleteTemplate,
    importTemplates,
  };
}
