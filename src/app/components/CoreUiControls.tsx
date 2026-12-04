"use client";

import {
  BACKEND_OPTIONS,
  PACKAGE_OPTIONS,
  UI_LIBRARY_OPTIONS,
} from "@/data/customize-options";
import type {
  CustomBackendOption,
  CustomizeSelections,
  CustomPackageId,
  CustomUiLibrary,
} from "@/types";
import { PackageToggleGrid } from "./PackageToggleGrid";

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

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="ctrl-core-heading"
        className="space-y-4 rounded-xl border border-ph-border bg-ph-surface p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="ctrl-core-heading"
            className="text-[18px] font-semibold text-ph-text"
          >
            1. Core Architecture & Project
          </h2>
          <span className="rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs text-ph-muted">
            Next.js · TS · Tailwind · Biome
          </span>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="project-folder-name"
            className="block text-sm font-medium text-ph-text"
          >
            Project folder name
          </label>
          <input
            id="project-folder-name"
            type="text"
            disabled={selections.backend === "express-ts"}
            value={
              selections.backend === "express-ts"
                ? "frontend / backend"
                : selections.projectName
            }
            onChange={(event) => onProjectNameChange(event.target.value)}
            placeholder="my-landing-page"
            className="h-11 w-full rounded-lg border border-ph-border bg-ph-bg px-3 font-mono text-sm text-ph-text placeholder:text-ph-muted focus:border-ph-border-strong disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ph-text">
            Backend selection
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {BACKEND_OPTIONS.map((option) => {
              const selected = selections.backend === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onBackendChange(option.value)}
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
      </section>

      <section
        aria-labelledby="ctrl-ui-heading"
        className="space-y-4 rounded-xl border border-ph-border bg-ph-surface p-5"
      >
        <h2
          id="ctrl-ui-heading"
          className="text-[18px] font-semibold text-ph-text"
        >
          2. UI Library, Charts & State
        </h2>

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
                  <span className="block text-sm font-semibold">
                    {option.label}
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
      </section>
    </div>
  );
}
