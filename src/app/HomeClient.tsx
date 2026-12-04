"use client";

import { useMemo } from "react";
import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  DEFAULT_CUSTOMIZE_SELECTIONS,
  PACKAGE_OPTIONS,
} from "@/data/customize-options";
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

interface HomeClientProps {
  dailyCommands: DailyCommandsData;
}

export function HomeClient({ dailyCommands }: HomeClientProps) {
  const [selections, setSelections] = useStoredState<CustomizeSelections>(
    WORKBENCH_STORAGE_KEY,
    DEFAULT_CUSTOMIZE_SELECTIONS,
  );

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

  const handleBackendChange = (backend: CustomBackendOption) => {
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
    setSelections((prev) => {
      const next = requiresBackend ? ensureBackend(prev) : prev;
      return { ...next, database };
    });
  };

  const handleAuthChange = (
    auth: CustomAuthOption,
    requiresBackend: boolean,
  ) => {
    setSelections((prev) => {
      const next = requiresBackend ? ensureBackend(prev) : prev;
      return { ...next, auth };
    });
  };

  const handleTogglePayment = (gateway: CustomPaymentGatewayId) => {
    setSelections((prev) => {
      const exists = prev.payments.includes(gateway);
      const payments = exists
        ? prev.payments.filter((item) => item !== gateway)
        : [...prev.payments, gateway];
      const next = !exists ? ensureBackend(prev) : prev;
      return { ...next, payments };
    });
  };

  const handleTogglePackage = (
    id: CustomPackageId,
    requiresBackend: boolean,
  ) => {
    setSelections((prev) => {
      const exists = prev.packages.includes(id);
      const packages = exists
        ? prev.packages.filter((item) => item !== id)
        : [...prev.packages, id];
      const next = !exists && requiresBackend ? ensureBackend(prev) : prev;
      return { ...next, packages };
    });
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
        onApplyPreset={setSelections}
        onReset={() => setSelections(DEFAULT_CUSTOMIZE_SELECTIONS)}
      />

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
          />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <LiveOutputPanel output={output} dailyCommands={dailyCommands} />
        </div>
      </div>
    </div>
  );
}
