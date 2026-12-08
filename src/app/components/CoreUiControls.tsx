"use client";

import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { SectionCard } from "@/components";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BACKEND_OPTIONS,
  PACKAGE_MANAGER_OPTIONS,
  PACKAGE_OPTIONS,
  UI_LIBRARY_OPTIONS,
} from "@/data/customize-options";
import { sanitizeProjectName } from "@/lib/customize-helpers";
import type {
  CustomBackendOption,
  CustomizeSelections,
  CustomPackageId,
  CustomPackageManager,
  CustomUiLibrary,
} from "@/types";
import { ChoiceOptionGrid } from "./ChoiceOptionGrid";
import { PackageToggleGrid } from "./PackageToggleGrid";

const SAMPLE_SLUGS = ["my-app", "saas-hub", "shop-api"];

interface CoreUiControlsProps {
  selections: CustomizeSelections;
  onProjectNameChange: (name: string) => void;
  onPackageManagerChange: (pm: CustomPackageManager) => void;
  onBackendChange: (backend: CustomBackendOption) => void;
  onAppPurposeChange: (purpose: string) => void;
  onCoreModulesChange: (modules: string) => void;
  onUiChange: (ui: CustomUiLibrary) => void;
  onTogglePackage: (id: CustomPackageId, requiresBackend: boolean) => void;
}

export function CoreUiControls({
  selections,
  onProjectNameChange,
  onPackageManagerChange,
  onBackendChange,
  onAppPurposeChange,
  onCoreModulesChange,
  onUiChange,
  onTogglePackage,
}: CoreUiControlsProps) {
  const [contextOpen, setContextOpen] = useState(
    Boolean(selections.appPurpose || selections.coreModules),
  );

  const uiExtras = PACKAGE_OPTIONS.filter((p) => p.group === "ui-extras").map(
    (p) => ({
      id: p.id,
      label: p.label,
      description: p.description,
      extra: p.requiresBackend,
    }),
  );

  const stateForms = PACKAGE_OPTIONS.filter(
    (p) => p.group === "state-forms",
  ).map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    extra: p.requiresBackend,
  }));

  const normalizedSlug = sanitizeProjectName(selections.projectName);
  const resolvedPath =
    selections.backend === "express-ts"
      ? `${normalizedSlug}/ (frontend + backend)`
      : `${normalizedSlug}/`;

  const selectedUiCount = [...uiExtras, ...stateForms].filter((item) =>
    selections.packages.includes(item.id),
  ).length;
  const uiLabel = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";
  const archLabel =
    selections.backend === "express-ts"
      ? "Next.js + Express"
      : selections.backend === "nextjs-fullstack"
        ? "Next.js Full-Stack"
        : "Frontend-Only";
  const coreSummary = `${archLabel} · ${selections.packageManager} · ${normalizedSlug}/`;
  const uiSummary = `${uiLabel} · ${selectedUiCount} packages`;

  return (
    <div className="space-y-4">
      <SectionCard
        headingId="ctrl-core-heading"
        title="1. Project & Architecture"
        summary={coreSummary}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="project-folder-name"
              className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Project Folder
            </label>
            <span className="font-mono text-[11px] text-accent-foreground">
              {resolvedPath}
            </span>
          </div>
          <div className="flex gap-2">
            <Input
              id="project-folder-name"
              type="text"
              value={selections.projectName}
              onChange={(event) => onProjectNameChange(event.target.value)}
              placeholder="my-fullstack-app"
              className="h-9 flex-1 rounded-xl bg-card/80 px-3 font-mono text-sm"
            />
            <div className="grid shrink-0 grid-cols-2 rounded-xl border border-border/80 bg-muted/75 p-0.5">
              {PACKAGE_MANAGER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selections.packageManager === option.value}
                  onClick={() => onPackageManagerChange(option.value)}
                  className={`min-h-[30px] rounded-lg px-2.5 font-mono text-xs font-medium transition-colors duration-150 ${
                    selections.packageManager === option.value
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_SLUGS.map((slug) => (
              <Button
                key={slug}
                type="button"
                variant={normalizedSlug === slug ? "secondary" : "outline"}
                size="xs"
                onClick={() => onProjectNameChange(slug)}
                className={`font-mono text-[11px] ${
                  normalizedSlug === slug
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {slug}
              </Button>
            ))}
          </div>
        </div>

        <ChoiceOptionGrid
          legend="Architecture"
          options={BACKEND_OPTIONS}
          selectedValue={selections.backend}
          columns={3}
          onSelect={(value) => onBackendChange(value)}
        />

        <Collapsible open={contextOpen} onOpenChange={setContextOpen}>
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
            <span>
              Project Brief (Optional{" "}
              {selections.appPurpose || selections.coreModules
                ? "· active"
                : ""}
              )
            </span>
            {contextOpen ? (
              <ChevronUp className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-3.5" aria-hidden="true" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2.5 pt-2.5">
            <Input
              type="text"
              value={selections.appPurpose}
              onChange={(event) => onAppPurposeChange(event.target.value)}
              placeholder="App purpose (e.g. Clinic booking SaaS)"
              aria-label="App purpose"
              className="h-9 bg-card/80 text-xs"
            />
            <Input
              type="text"
              value={selections.coreModules}
              onChange={(event) => onCoreModulesChange(event.target.value)}
              placeholder="Core modules (e.g. Appointments, Doctors, Invoices)"
              aria-label="Core modules"
              className="h-9 bg-card/80 text-xs"
            />
          </CollapsibleContent>
        </Collapsible>
      </SectionCard>

      <SectionCard
        headingId="ctrl-ui-heading"
        title="2. UI & Packages"
        summary={uiSummary}
      >
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            UI Library
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {UI_LIBRARY_OPTIONS.map((option) => {
              const selected = selections.uiLibrary === option.value;
              const cmd =
                selections.packageManager === "bun" && option.value === "shadcn"
                  ? "bunx --bun shadcn@latest init"
                  : selections.packageManager === "bun"
                    ? "bun add -d daisyui@latest"
                    : option.command;
              return (
                <Tooltip key={option.value}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onUiChange(option.value)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors duration-150 ${
                          selected
                            ? "border-primary bg-accent/75"
                            : "border-border/80 bg-card/65 hover:border-ph-border-strong hover:bg-muted/60"
                        }`}
                      />
                    }
                  >
                    <span className="flex items-center justify-between gap-1.5 text-sm font-medium text-foreground">
                      <span>{option.label}</span>
                      {selected && (
                        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-2.5" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {option.hint}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="font-mono">
                    {cmd}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Icons &amp; Charts
          </p>
          <PackageToggleGrid
            items={uiExtras}
            selectedIds={selections.packages}
            onToggle={onTogglePackage}
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Forms &amp; State
          </p>
          <PackageToggleGrid
            items={stateForms}
            selectedIds={selections.packages}
            onToggle={onTogglePackage}
          />
        </div>
      </SectionCard>
    </div>
  );
}
