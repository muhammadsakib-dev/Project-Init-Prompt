"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  DEFAULT_CUSTOMIZE_SELECTIONS,
  PACKAGE_OPTIONS,
  PAYMENT_OPTIONS,
} from "@/data/customize-options";
import { CLEAN_CODE_RULE_OPTIONS } from "@/data/customize-quality-options";
import { generateCustomizeOutput } from "@/lib/customize-generator";
import { sanitizeProjectName } from "@/lib/customize-helpers";
import { parseStackFromSearch } from "@/lib/stack-url";
import { useStoredState } from "@/lib/storage";
import {
  ensureServerConfig,
  toggleArrayItem,
  transitionBackend,
} from "@/lib/workbench-state";
import type {
  CustomAuthOption,
  CustomBackendOption,
  CustomCleanCodeRuleId,
  CustomDatabaseOption,
  CustomDeployTarget,
  CustomFileStructureOption,
  CustomizeSelections,
  CustomMaxLinesOption,
  CustomPackageId,
  CustomPackageManager,
  CustomPaymentGatewayId,
  CustomUiLibrary,
  DailyCommandsData,
  SavedCustomPreset,
} from "@/types";
import {
  BackendQualityControls,
  CoreUiControls,
  LiveOutputPanel,
  PresetBar,
  WorkbenchHeader,
} from "./components";

const WORKBENCH_STORAGE_KEY = "prompt-hub-workbench-v3";
const CUSTOM_PRESETS_KEY = "prompt-hub-custom-presets-v1";
const INITIAL_SAVED_PRESETS: { items: SavedCustomPreset[] } = { items: [] };

interface AutoBackendNotice {
  reason: string;
  previous: CustomizeSelections;
}

interface HomeClientProps {
  dailyCommands: DailyCommandsData;
}

export function HomeClient({ dailyCommands }: HomeClientProps) {
  const [selections, setSelections] = useStoredState<CustomizeSelections>(
    WORKBENCH_STORAGE_KEY,
    DEFAULT_CUSTOMIZE_SELECTIONS,
  );
  const [savedStore, setSavedStore] = useStoredState<{
    items: SavedCustomPreset[];
  }>(CUSTOM_PRESETS_KEY, INITIAL_SAVED_PRESETS);
  const [autoBackendNotice, setAutoBackendNotice] =
    useState<AutoBackendNotice | null>(null);
  const urlAppliedRef = useRef(false);

  useEffect(() => {
    if (urlAppliedRef.current) return;
    urlAppliedRef.current = true;
    const parsed = parseStackFromSearch(
      window.location.search,
      DEFAULT_CUSTOMIZE_SELECTIONS,
    );
    if (parsed) setSelections(parsed);
  }, [setSelections]);

  const output = useMemo(
    () => generateCustomizeOutput(selections),
    [selections],
  );

  const applySelection = (
    reason: string | null,
    requireExpressOnly: boolean,
    buildNext: (base: CustomizeSelections) => CustomizeSelections,
  ) => {
    const needsUpgrade =
      Boolean(reason) &&
      (requireExpressOnly
        ? selections.backend !== "express-ts"
        : selections.backend === "none");
    if (needsUpgrade && reason) {
      setAutoBackendNotice({ reason, previous: selections });
    }
    const base = needsUpgrade
      ? ensureServerConfig(selections, requireExpressOnly)
      : selections;
    setSelections(buildNext(base));
  };

  const handleBackendChange = (backend: CustomBackendOption) => {
    setAutoBackendNotice(null);
    setSelections((prev) => transitionBackend(prev, backend));
  };

  const handleDatabaseChange = (
    database: CustomDatabaseOption,
    requiresBackend: boolean,
  ) => {
    const label =
      DATABASE_OPTIONS.find((d) => d.value === database)?.label ?? database;
    applySelection(requiresBackend ? label : null, false, (base) => ({
      ...base,
      database,
    }));
  };

  const handleAuthChange = (
    auth: CustomAuthOption,
    requiresBackend: boolean,
  ) => {
    const label = AUTH_OPTIONS.find((a) => a.value === auth)?.label ?? auth;
    applySelection(requiresBackend ? label : null, false, (base) => ({
      ...base,
      auth,
    }));
  };

  const handleTogglePayment = (gateway: CustomPaymentGatewayId) => {
    const exists = selections.payments.includes(gateway);
    const label =
      PAYMENT_OPTIONS.find((p) => p.value === gateway)?.label ?? gateway;
    applySelection(!exists ? label : null, false, (base) => ({
      ...base,
      payments: toggleArrayItem(base.payments, gateway),
    }));
  };

  const handleTogglePackage = (
    id: CustomPackageId,
    requiresBackend: boolean,
  ) => {
    const exists = selections.packages.includes(id);
    const label = PACKAGE_OPTIONS.find((p) => p.id === id)?.label ?? id;
    applySelection(
      !exists && requiresBackend ? label : null,
      id === "backend-security",
      (base) => ({
        ...base,
        packages: toggleArrayItem(base.packages, id),
      }),
    );
  };

  const handleToggleAllCleanRules = () => {
    const allIds = CLEAN_CODE_RULE_OPTIONS.map((r) => r.id);
    setSelections((prev) => ({
      ...prev,
      cleanCodeRules:
        prev.cleanCodeRules.length === allIds.length ? [] : allIds,
    }));
  };

  const handleSaveCustomPreset = (label: string) => {
    const entry: SavedCustomPreset = {
      id: `saved-${Date.now()}`,
      label,
      selections,
      createdAt: new Date().toISOString(),
    };
    setSavedStore((prev) => ({ items: [...prev.items, entry] }));
  };

  const slug = sanitizeProjectName(selections.projectName);

  return (
    <div className="space-y-5">
      <WorkbenchHeader
        backend={selections.backend}
        packageManager={selections.packageManager}
        hasAuth={selections.auth === "better-auth"}
        slug={slug}
        autoBackendReason={autoBackendNotice?.reason ?? null}
        onUndoAutoBackend={() => {
          if (!autoBackendNotice) return;
          setSelections(autoBackendNotice.previous);
          setAutoBackendNotice(null);
        }}
        onDismissNotice={() => setAutoBackendNotice(null)}
      />

      <PresetBar
        selections={selections}
        savedPresets={savedStore.items}
        onApplyPreset={(presetSelections) => {
          setAutoBackendNotice(null);
          setSelections(presetSelections);
        }}
        onSaveCustomPreset={handleSaveCustomPreset}
        onDeleteCustomPreset={(id) =>
          setSavedStore((prev) => ({
            items: prev.items.filter((item) => item.id !== id),
          }))
        }
        onReset={() => {
          setAutoBackendNotice(null);
          setSelections(DEFAULT_CUSTOMIZE_SELECTIONS);
        }}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div id="builder-controls" className="space-y-4 lg:col-span-5">
          <CoreUiControls
            selections={selections}
            onProjectNameChange={(projectName) =>
              setSelections((prev) => ({ ...prev, projectName }))
            }
            onPackageManagerChange={(packageManager: CustomPackageManager) =>
              setSelections((prev) => ({ ...prev, packageManager }))
            }
            onBackendChange={handleBackendChange}
            onAppPurposeChange={(appPurpose) =>
              setSelections((prev) => ({ ...prev, appPurpose }))
            }
            onCoreModulesChange={(coreModules) =>
              setSelections((prev) => ({ ...prev, coreModules }))
            }
            onUiChange={(uiLibrary: CustomUiLibrary) =>
              setSelections((prev) => ({ ...prev, uiLibrary }))
            }
            onTogglePackage={handleTogglePackage}
          />

          <BackendQualityControls
            selections={selections}
            onDatabaseChange={handleDatabaseChange}
            onAuthChange={handleAuthChange}
            onTogglePayment={handleTogglePayment}
            onTogglePackage={handleTogglePackage}
            onStructureChange={(fileStructure: CustomFileStructureOption) =>
              setSelections((prev) => ({ ...prev, fileStructure }))
            }
            onMaxLinesChange={(maxFileLines: CustomMaxLinesOption) =>
              setSelections((prev) => ({ ...prev, maxFileLines }))
            }
            onDeployTargetChange={(deployTarget: CustomDeployTarget) =>
              setSelections((prev) => ({ ...prev, deployTarget }))
            }
            onToggleCleanRule={(rule: CustomCleanCodeRuleId) =>
              setSelections((prev) => ({
                ...prev,
                cleanCodeRules: toggleArrayItem(prev.cleanCodeRules, rule),
              }))
            }
            onToggleAllCleanRules={handleToggleAllCleanRules}
          />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LiveOutputPanel
            selections={selections}
            output={output}
            dailyCommands={dailyCommands}
            packageManager={selections.packageManager}
          />
        </div>
      </div>
    </div>
  );
}
