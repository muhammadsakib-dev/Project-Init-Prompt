"use client";

import { RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  DEFAULT_CUSTOMIZE_SELECTIONS,
  PACKAGE_OPTIONS,
  PAYMENT_OPTIONS,
} from "@/data/customize-options";
import { CLEAN_CODE_RULE_OPTIONS } from "@/data/customize-quality-options";
import { generateCustomizeOutput } from "@/lib/customize-generator";
import { useStoredState } from "@/lib/storage";
import type {
  CustomAuthOption,
  CustomBackendOption,
  CustomCleanCodeRuleId,
  CustomDatabaseOption,
  CustomFileStructureOption,
  CustomizeSelections,
  CustomMaxLinesOption,
  CustomPackageId,
  CustomPaymentGatewayId,
  CustomUiLibrary,
  DailyCommandsData,
} from "@/types";
import {
  BackendQualityControls,
  CoreUiControls,
  LiveOutputPanel,
  PresetBar,
} from "./components";

const WORKBENCH_STORAGE_KEY = "prompt-hub-workbench-v3";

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
  const [autoBackendNotice, setAutoBackendNotice] =
    useState<AutoBackendNotice | null>(null);

  const output = useMemo(
    () => generateCustomizeOutput(selections),
    [selections],
  );

  const ensureBackend = (prev: CustomizeSelections): CustomizeSelections =>
    prev.backend === "express-ts"
      ? prev
      : {
          ...prev,
          backend: "express-ts",
          fileStructure: "fullstack-split",
          packages: prev.packages.includes("backend-security")
            ? prev.packages
            : [...prev.packages, "backend-security"],
        };

  const applySelection = (
    reason: string | null,
    buildNext: (base: CustomizeSelections) => CustomizeSelections,
  ) => {
    const activatingBackend =
      Boolean(reason) && selections.backend !== "express-ts";
    if (activatingBackend && reason) {
      setAutoBackendNotice({ reason, previous: selections });
    }
    const base = activatingBackend ? ensureBackend(selections) : selections;
    setSelections(buildNext(base));
  };

  const handleBackendChange = (backend: CustomBackendOption) => {
    setAutoBackendNotice(null);
    if (backend === "none") {
      const backendPkgs = new Set(
        PACKAGE_OPTIONS.filter((p) => p.requiresBackend).map((p) => p.id),
      );
      const backendDbs = new Set(
        DATABASE_OPTIONS.filter((d) => d.requiresBackend).map((d) => d.value),
      );
      const backendAuths = new Set(
        AUTH_OPTIONS.filter((a) => a.requiresBackend).map((a) => a.value),
      );

      setSelections((prev) => ({
        ...prev,
        backend: "none",
        fileStructure: "feature-based",
        database: backendDbs.has(prev.database) ? "none" : prev.database,
        auth: backendAuths.has(prev.auth) ? "none" : prev.auth,
        payments: [],
        packages: prev.packages.filter((id) => !backendPkgs.has(id)),
      }));
      return;
    }

    setSelections((prev) => ensureBackend(prev));
  };

  const handleDatabaseChange = (
    database: CustomDatabaseOption,
    requiresBackend: boolean,
  ) => {
    const label =
      DATABASE_OPTIONS.find((d) => d.value === database)?.label ?? database;
    applySelection(requiresBackend ? label : null, (base) => ({
      ...base,
      database,
    }));
  };

  const handleAuthChange = (
    auth: CustomAuthOption,
    requiresBackend: boolean,
  ) => {
    const label = AUTH_OPTIONS.find((a) => a.value === auth)?.label ?? auth;
    applySelection(requiresBackend ? label : null, (base) => ({
      ...base,
      auth,
    }));
  };

  const handleTogglePayment = (gateway: CustomPaymentGatewayId) => {
    const exists = selections.payments.includes(gateway);
    const label =
      PAYMENT_OPTIONS.find((p) => p.value === gateway)?.label ?? gateway;
    applySelection(!exists ? label : null, (base) => ({
      ...base,
      payments: exists
        ? base.payments.filter((item) => item !== gateway)
        : [...base.payments, gateway],
    }));
  };

  const handleTogglePackage = (
    id: CustomPackageId,
    requiresBackend: boolean,
  ) => {
    const exists = selections.packages.includes(id);
    const label = PACKAGE_OPTIONS.find((p) => p.id === id)?.label ?? id;
    applySelection(!exists && requiresBackend ? label : null, (base) => ({
      ...base,
      packages: exists
        ? base.packages.filter((item) => item !== id)
        : [...base.packages, id],
    }));
  };

  const handleToggleCleanRule = (rule: CustomCleanCodeRuleId) => {
    setSelections((prev) => {
      const exists = prev.cleanCodeRules.includes(rule);
      const cleanCodeRules = exists
        ? prev.cleanCodeRules.filter((item) => item !== rule)
        : [...prev.cleanCodeRules, rule];
      return { ...prev, cleanCodeRules };
    });
  };

  const handleToggleAllCleanRules = () => {
    const allIds = CLEAN_CODE_RULE_OPTIONS.map((r) => r.id);
    setSelections((prev) => ({
      ...prev,
      cleanCodeRules:
        prev.cleanCodeRules.length === allIds.length ? [] : allIds,
    }));
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold leading-tight text-ph-text lg:text-[30px]">
          Project Customizer & AI Prompt Workbench
        </h1>
        <p className="max-w-[70ch] text-base text-ph-muted">
          Pick an instant template or customize your approved tech stack to
          generate setup commands, initialization prompts, and{" "}
          <code className="font-mono text-sm text-ph-text">AGENTS.md</code>{" "}
          rules immediately.
        </p>
      </header>

      <PresetBar
        selections={selections}
        onApplyPreset={(presetSelections) => {
          setAutoBackendNotice(null);
          setSelections(presetSelections);
        }}
        onReset={() => {
          setAutoBackendNotice(null);
          setSelections(DEFAULT_CUSTOMIZE_SELECTIONS);
        }}
      />

      {autoBackendNotice && (
        <output className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ph-border-strong bg-ph-surface px-4 py-2.5 text-sm">
          <p className="text-ph-text">
            Enabled <span className="font-semibold">Express.js + TS</span>{" "}
            backend automatically for{" "}
            <span className="font-mono text-xs underline underline-offset-4">
              {autoBackendNotice.reason}
            </span>
            .
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelections(autoBackendNotice.previous);
                setAutoBackendNotice(null);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-ph-border bg-ph-bg px-2.5 text-xs font-semibold text-ph-text hover:border-ph-border-strong"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              aria-label="Dismiss notice"
              onClick={() => setAutoBackendNotice(null)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ph-border bg-ph-bg text-ph-muted hover:border-ph-border-strong hover:text-ph-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </output>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div id="builder-controls" className="space-y-5 lg:col-span-5">
          <CoreUiControls
            selections={selections}
            onProjectNameChange={(projectName) =>
              setSelections((prev) => ({ ...prev, projectName }))
            }
            onBackendChange={handleBackendChange}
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
            onToggleCleanRule={handleToggleCleanRule}
            onToggleAllCleanRules={handleToggleAllCleanRules}
          />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LiveOutputPanel output={output} dailyCommands={dailyCommands} />
        </div>
      </div>
    </div>
  );
}
