"use client";

import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  PACKAGE_OPTIONS,
  PAYMENT_OPTIONS,
} from "@/data/customize-options";
import {
  CLEAN_CODE_RULE_OPTIONS,
  FILE_STRUCTURE_OPTIONS,
  MAX_LINES_OPTIONS,
} from "@/data/customize-quality-options";
import type {
  CustomAuthOption,
  CustomCleanCodeRuleId,
  CustomDatabaseOption,
  CustomFileStructureOption,
  CustomizeSelections,
  CustomMaxLinesOption,
  CustomPackageId,
  CustomPaymentGatewayId,
} from "@/types";
import { PackageToggleGrid } from "./PackageToggleGrid";

interface BackendQualityControlsProps {
  selections: CustomizeSelections;
  onDatabaseChange: (
    db: CustomDatabaseOption,
    requiresBackend: boolean,
  ) => void;
  onAuthChange: (auth: CustomAuthOption, requiresBackend: boolean) => void;
  onTogglePayment: (gateway: CustomPaymentGatewayId) => void;
  onTogglePackage: (id: CustomPackageId, requiresBackend: boolean) => void;
  onStructureChange: (structure: CustomFileStructureOption) => void;
  onMaxLinesChange: (maxLines: CustomMaxLinesOption) => void;
  onToggleCleanRule: (rule: CustomCleanCodeRuleId) => void;
}

export function BackendQualityControls({
  selections,
  onDatabaseChange,
  onAuthChange,
  onTogglePayment,
  onTogglePackage,
  onStructureChange,
  onMaxLinesChange,
  onToggleCleanRule,
}: BackendQualityControlsProps) {
  const serviceItems = PACKAGE_OPTIONS.filter(
    (p) => p.group === "backend-services",
  ).map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    extra: p.requiresBackend,
  }));

  const paymentItems = PAYMENT_OPTIONS.map((p) => ({
    id: p.value,
    label: p.label,
    description: p.hint,
    extra: true,
  }));

  const cleanItems = CLEAN_CODE_RULE_OPTIONS.map((r) => ({
    id: r.id,
    label: r.label,
    description: r.promptRule,
  }));

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="ctrl-backend-heading"
        className="space-y-4 rounded-xl border border-ph-border bg-ph-surface p-5"
      >
        <div className="space-y-1">
          <h2
            id="ctrl-backend-heading"
            className="text-[18px] font-semibold text-ph-text"
          >
            3. Database, Auth, Services & Payments
          </h2>
          <p className="text-xs text-ph-muted">
            Selecting any backend-dependent option automatically enables the
            Express.js backend.
          </p>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">Database</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DATABASE_OPTIONS.map((option) => {
              const selected = selections.database === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onDatabaseChange(option.value, option.requiresBackend)
                  }
                  className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors duration-150 ${
                    selected
                      ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                      : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-xs ${
                      selected ? "text-ph-on-primary/80" : "text-ph-muted"
                    }`}
                  >
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">
            Authentication
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AUTH_OPTIONS.map((option) => {
              const selected = selections.auth === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onAuthChange(option.value, option.requiresBackend)
                  }
                  className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors duration-150 ${
                    selected
                      ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                      : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
                  }`}
                >
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>
                  <span
                    className={`mt-0.5 block text-xs ${
                      selected ? "text-ph-on-primary/80" : "text-ph-muted"
                    }`}
                  >
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">
            Media, Email & Security
          </p>
          <PackageToggleGrid
            items={serviceItems}
            selectedIds={selections.packages}
            onToggle={onTogglePackage}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">
            Payment Gateways (Pick one or both)
          </p>
          <PackageToggleGrid
            items={paymentItems}
            selectedIds={selections.payments}
            onToggle={(id) => onTogglePayment(id)}
          />
        </div>
      </section>

      <section
        aria-labelledby="ctrl-quality-heading"
        className="space-y-4 rounded-xl border border-ph-border bg-ph-surface p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="ctrl-quality-heading"
            className="text-[18px] font-semibold text-ph-text"
          >
            4. File Structure & Clean Code Rules
          </h2>
          <span className="rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs text-ph-muted">
            Biome
          </span>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">
            Folder architecture
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {FILE_STRUCTURE_OPTIONS.map((option) => {
              const selected =
                (selections.backend === "express-ts"
                  ? "fullstack-split"
                  : selections.fileStructure) === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onStructureChange(option.value)}
                  className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors duration-150 ${
                    selected
                      ? "border-ph-border-strong bg-ph-subtle"
                      : "border-ph-border bg-ph-bg hover:border-ph-border-strong"
                  }`}
                >
                  <span className="block text-sm font-semibold text-ph-text">
                    {option.label}
                  </span>
                  <span className="mt-1 block truncate font-mono text-[11px] text-ph-muted">
                    {option.tree}
                  </span>
                  <span className="mt-1 block text-xs text-ph-muted">
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">
            Max lines per file
          </legend>
          <div className="flex flex-wrap gap-2">
            {MAX_LINES_OPTIONS.map((option) => {
              const selected = selections.maxFileLines === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onMaxLinesChange(option.value)}
                  className={`min-h-[44px] rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150 ${
                    selected
                      ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                      : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">Clean Code Rules</p>
          <PackageToggleGrid
            items={cleanItems}
            selectedIds={selections.cleanCodeRules}
            onToggle={(id) => onToggleCleanRule(id)}
          />
        </div>
      </section>
    </div>
  );
}
