"use client";

import { Check } from "lucide-react";
import { SectionCard } from "@/components";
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
import { ChoiceOptionGrid } from "./ChoiceOptionGrid";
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
  onToggleAllCleanRules: () => void;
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
  onToggleAllCleanRules,
}: BackendQualityControlsProps) {
  const showBackendHint = selections.backend === "none";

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

  const allRulesSelected =
    selections.cleanCodeRules.length === CLEAN_CODE_RULE_OPTIONS.length;

  const backendSummary =
    selections.backend === "none"
      ? "Disabled (selecting an item enables Express.js)"
      : [
          selections.database === "mongodb-mongoose" ? "MongoDB" : "No DB",
          selections.auth === "better-auth" ? "Better Auth" : "No Auth",
          selections.payments.length > 0
            ? `${selections.payments.length} payment`
            : null,
        ]
          .filter(Boolean)
          .join(" · ");

  const qualitySummary = `${selections.maxFileLines}L max · ${selections.cleanCodeRules.length}/${CLEAN_CODE_RULE_OPTIONS.length} rules`;

  return (
    <div className="space-y-5">
      <SectionCard
        headingId="ctrl-backend-heading"
        title="3. Database, Auth, Services & Payments"
        summary={backendSummary}
      >
        <p className="text-xs text-ph-muted">
          Selecting any backend-dependent option automatically enables the
          Express.js backend.
        </p>

        <ChoiceOptionGrid
          legend="Database"
          options={DATABASE_OPTIONS}
          selectedValue={selections.database}
          showBackendHint={showBackendHint}
          onSelect={onDatabaseChange}
        />

        <ChoiceOptionGrid
          legend="Authentication"
          options={AUTH_OPTIONS}
          selectedValue={selections.auth}
          showBackendHint={showBackendHint}
          onSelect={onAuthChange}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">
            Media, Email &amp; Security
          </p>
          <PackageToggleGrid
            items={serviceItems}
            selectedIds={selections.packages}
            showBackendHint={showBackendHint}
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
            showBackendHint={showBackendHint}
            onToggle={(id) => onTogglePayment(id)}
          />
        </div>
      </SectionCard>

      <SectionCard
        headingId="ctrl-quality-heading"
        title="4. File Structure & Clean Code Rules"
        badge="Biome"
        summary={qualitySummary}
      >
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
                      ? "border-ph-primary bg-ph-accent-soft ring-1 ring-ph-primary/20"
                      : "border-ph-border bg-ph-bg hover:border-ph-border-strong hover:bg-ph-subtle"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-ph-text">
                    <span>{option.label}</span>
                    {selected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ph-primary text-ph-on-primary">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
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
                      ? "border-ph-primary bg-ph-primary text-ph-on-primary"
                      : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong hover:bg-ph-subtle"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-ph-text">Clean Code Rules</p>
            <button
              type="button"
              onClick={onToggleAllCleanRules}
              className="rounded-md border border-ph-accent-border/40 bg-ph-accent-soft px-2.5 py-0.5 text-xs font-medium text-ph-accent-text transition-colors duration-150 hover:border-ph-primary"
            >
              {allRulesSelected ? "Clear all" : "Select all"}
            </button>
          </div>
          <PackageToggleGrid
            items={cleanItems}
            selectedIds={selections.cleanCodeRules}
            onToggle={(id) => onToggleCleanRule(id)}
          />
        </div>
      </SectionCard>
    </div>
  );
}
