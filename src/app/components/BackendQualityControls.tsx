"use client";

import { Check } from "lucide-react";
import { SectionCard } from "@/components";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  DEPLOY_TARGET_OPTIONS,
  PACKAGE_OPTIONS,
  PAYMENT_OPTIONS,
} from "@/data/customize-options";
import {
  CLEAN_CODE_RULE_OPTIONS,
  FILE_STRUCTURE_OPTIONS,
  MAX_LINES_OPTIONS,
} from "@/data/customize-quality-options";
import { describeDbLabel } from "@/lib/customize-helpers";
import type {
  CustomAuthOption,
  CustomCleanCodeRuleId,
  CustomDatabaseOption,
  CustomDeployTarget,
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
  onDeployTargetChange: (target: CustomDeployTarget) => void;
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
  onDeployTargetChange,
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
    description: r.shortHint,
  }));

  const allRulesSelected =
    selections.cleanCodeRules.length === CLEAN_CODE_RULE_OPTIONS.length;

  const dbLabel = describeDbLabel(selections) ?? "No DB";
  const backendSummary =
    selections.backend === "none"
      ? "Optional · auto-enables backend"
      : [
          dbLabel,
          selections.auth === "better-auth" ? "Better Auth" : "No Auth",
          selections.payments.length > 0
            ? `${selections.payments.length} payment`
            : null,
        ]
          .filter(Boolean)
          .join(" · ");

  const lockedToFullStack = selections.backend === "express-ts";
  const effectiveStructureValue = lockedToFullStack
    ? "fullstack-split"
    : selections.fileStructure;
  const effectiveStructure =
    effectiveStructureValue === "fullstack-split"
      ? "Full-Stack Split"
      : "Feature Pattern";
  const qualitySummary = `${effectiveStructure} · ${selections.maxFileLines}L · ${selections.deployTarget === "docker-vps" ? "Docker" : "Vercel"}`;

  return (
    <div className="space-y-4">
      <SectionCard
        headingId="ctrl-backend-heading"
        title="3. Data, Auth & Services"
        summary={backendSummary}
      >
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
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Services &amp; Security
          </p>
          <PackageToggleGrid
            items={serviceItems}
            selectedIds={selections.packages}
            showBackendHint={showBackendHint}
            onToggle={onTogglePackage}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Payments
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
        title="4. Structure, Deploy & Rules"
        summary={qualitySummary}
        defaultOpen={false}
      >
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Folder Architecture
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {FILE_STRUCTURE_OPTIONS.map((option) => {
              const selected = effectiveStructureValue === option.value;
              const disabled =
                lockedToFullStack && option.value === "feature-based";
              return (
                <Tooltip key={option.value}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        onClick={() => onStructureChange(option.value)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                          disabled
                            ? "cursor-not-allowed border-border/50 bg-muted/40 opacity-55"
                            : selected
                              ? "border-primary bg-accent/75"
                              : "border-border/80 bg-card/65 hover:border-ph-border-strong hover:bg-muted/60"
                        }`}
                      />
                    }
                  >
                    <span className="flex items-center justify-between gap-2 text-sm font-medium text-foreground">
                      <span>{option.label}</span>
                      {selected && (
                        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {disabled ? "Frontend-only option" : option.hint}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-sm font-mono">
                    {disabled
                      ? "Express backend uses Full-Stack Split."
                      : option.tree}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </fieldset>

        <ChoiceOptionGrid
          legend="Deploy Target"
          options={DEPLOY_TARGET_OPTIONS}
          selectedValue={selections.deployTarget}
          onSelect={(value) => onDeployTargetChange(value)}
        />

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Max Lines Per File
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {MAX_LINES_OPTIONS.map((option) => {
              const selected = selections.maxFileLines === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant={selected ? "default" : "outline"}
                  size="lg"
                  aria-pressed={selected}
                  onClick={() => onMaxLinesChange(option.value)}
                  className="text-xs"
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Clean Code Rules
            </p>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onToggleAllCleanRules}
              className="text-xs text-accent-foreground hover:bg-accent"
            >
              {allRulesSelected ? "Clear all" : "Select all"}
            </Button>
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
