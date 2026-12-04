"use client";

import { Check } from "lucide-react";
import { SectionCard } from "@/components";
import {
  BACKEND_OPTIONS,
  PACKAGE_OPTIONS,
  UI_LIBRARY_OPTIONS,
} from "@/data/customize-options";
import { sanitizeProjectName } from "@/lib/customize-helpers";
import type {
  CustomBackendOption,
  CustomizeSelections,
  CustomPackageId,
  CustomUiLibrary,
} from "@/types";
import { ChoiceOptionGrid } from "./ChoiceOptionGrid";
import { PackageToggleGrid } from "./PackageToggleGrid";

const SAMPLE_SLUGS = ["my-app", "saas-hub", "shop-api"];

interface CoreUiControlsProps {
  selections: CustomizeSelections;
  onProjectNameChange: (name: string) => void;
  onBackendChange: (backend: CustomBackendOption) => void;
  onUiChange: (ui: CustomUiLibrary) => void;
  onTogglePackage: (id: CustomPackageId, requiresBackend: boolean) => void;
}

export function CoreUiControls({
  selections,
  onProjectNameChange,
  onBackendChange,
  onUiChange,
  onTogglePackage,
}: CoreUiControlsProps) {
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
      ? `${normalizedSlug}/ (frontend/ + backend/)`
      : `${normalizedSlug}/`;

  const selectedUiCount = [...uiExtras, ...stateForms].filter((item) =>
    selections.packages.includes(item.id),
  ).length;
  const uiLabel = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";
  const coreSummary = `${selections.backend === "express-ts" ? "Next.js + Express" : "Frontend-Only"} · ${normalizedSlug}/`;
  const uiSummary = `${uiLabel} · ${selectedUiCount} selected`;

  return (
    <div className="space-y-5">
      <SectionCard
        headingId="ctrl-core-heading"
        title="1. Core Architecture & Project"
        badge="Next.js · TS · Tailwind · Biome"
        summary={coreSummary}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="project-folder-name"
              className="block text-sm font-medium text-ph-text"
            >
              Project folder name
            </label>
            <span className="font-mono text-xs text-ph-muted">
              {resolvedPath}
            </span>
          </div>
          <input
            id="project-folder-name"
            type="text"
            value={selections.projectName}
            onChange={(event) => onProjectNameChange(event.target.value)}
            placeholder="my-fullstack-app"
            className="h-11 w-full rounded-lg border border-ph-border bg-ph-bg px-3 font-mono text-sm text-ph-text placeholder:text-ph-muted focus:border-ph-border-strong"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-ph-muted">Quick fill:</span>
            {SAMPLE_SLUGS.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onProjectNameChange(slug)}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors duration-150 ${
                  normalizedSlug === slug
                    ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                    : "border-ph-border bg-ph-bg text-ph-muted hover:border-ph-border-strong hover:text-ph-text"
                }`}
              >
                {slug}
              </button>
            ))}
          </div>
        </div>

        <ChoiceOptionGrid
          legend="Backend selection"
          options={BACKEND_OPTIONS}
          selectedValue={selections.backend}
          onSelect={(value) => onBackendChange(value)}
        />
      </SectionCard>

      <SectionCard
        headingId="ctrl-ui-heading"
        title="2. UI Library, Charts & State"
        summary={uiSummary}
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">
            Primary UI library
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {UI_LIBRARY_OPTIONS.map((option) => {
              const selected = selections.uiLibrary === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onUiChange(option.value)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-left transition-colors duration-150 ${
                    selected
                      ? "border-ph-border-strong bg-ph-primary text-ph-on-primary"
                      : "border-ph-border bg-ph-bg text-ph-text hover:border-ph-border-strong"
                  }`}
                >
                  <span className="flex items-center justify-between gap-1.5 text-sm font-semibold">
                    <span>{option.label}</span>
                    {selected && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span
                    className={`block truncate font-mono text-[11px] ${
                      selected ? "text-ph-on-primary/80" : "text-ph-muted"
                    }`}
                  >
                    {option.command}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">
            Icons, Animation & Charts
          </p>
          <PackageToggleGrid
            items={uiExtras}
            selectedIds={selections.packages}
            onToggle={onTogglePackage}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-ph-text">
            Forms, Validation & State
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
