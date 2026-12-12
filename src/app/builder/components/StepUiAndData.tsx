"use client";

import type { SetupConfigPatch } from "@/lib/reconcile-config";
import {
  DATA_FETCHING_OPTIONS,
  FORM_OPTIONS,
  getCompatibleUiLibraries,
  getFrameworkMeta,
  SHADCN_BASES,
  SHADCN_COLORS,
  SHADCN_ICONS,
  SHADCN_PRIMITIVE_OPTIONS,
  SHADCN_STYLES,
  STATE_OPTIONS,
  VALIDATION_OPTIONS,
} from "@/registry";
import type { ProjectSetupConfig } from "@/types";
import { GoogleFontSection } from "./GoogleFontSection";
import {
  MultiSelectGrid,
  SingleSelectGrid,
  ToggleSettingRow,
} from "./OptionCards";

export function StepUiAndData({
  config,
  onPatch,
}: {
  config: ProjectSetupConfig;
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const fw = getFrameworkMeta(config.framework);
  const compatibleUis = getCompatibleUiLibraries(
    config.framework,
    config.tailwind,
  );

  const togglePrimitive = (name: string) => {
    const current = config.shadcn.starterPrimitives;
    const next = current.includes(name)
      ? current.filter((item) => item !== name)
      : [...current, name];
    onPatch({ shadcn: { starterPrimitives: next } });
  };

  return (
    <div className="space-y-6">
      <SingleSelectGrid
        label={`UI Library (${fw.label})`}
        value={config.uiLibrary}
        onChange={(uiLibrary) => onPatch({ uiLibrary })}
        options={compatibleUis.map((lib) => ({
          id: lib.id,
          label: lib.label,
          description: lib.description,
          recommended: lib.recommendedFor?.includes(config.framework),
        }))}
        columns={2}
      />

      {config.uiLibrary === "shadcn-ui" ? (
        <div className="space-y-4 rounded-xl border border-primary/20 bg-muted/25 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SingleSelectGrid
              label="Primitive Engine"
              value={config.shadcn.base}
              onChange={(base) => onPatch({ shadcn: { base } })}
              options={SHADCN_BASES}
              columns={2}
            />
            <SingleSelectGrid
              label="Visual Style"
              value={config.shadcn.style}
              onChange={(style) => onPatch({ shadcn: { style } })}
              options={SHADCN_STYLES}
              columns={3}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SingleSelectGrid
              label="Base Color"
              value={config.shadcn.baseColor}
              onChange={(baseColor) => onPatch({ shadcn: { baseColor } })}
              options={SHADCN_COLORS}
              columns={3}
            />
            <SingleSelectGrid
              label="Icon Library"
              value={config.shadcn.iconLibrary}
              onChange={(iconLibrary) => onPatch({ shadcn: { iconLibrary } })}
              options={SHADCN_ICONS}
              columns={2}
            />
            <ToggleSettingRow
              id="shadcn-css-vars"
              title="CSS Variables"
              description="Theme tokens"
              checked={config.shadcn.cssVariables}
              onCheckedChange={(cssVariables) =>
                onPatch({ shadcn: { cssVariables } })
              }
            />
          </div>

          <MultiSelectGrid
            idPrefix="shadcn-prim"
            label="Starter UI Components"
            values={config.shadcn.starterPrimitives}
            onToggle={togglePrimitive}
            options={SHADCN_PRIMITIVE_OPTIONS.map((item) => ({
              id: item,
              label: item,
            }))}
            columns={3}
          />
        </div>
      ) : null}

      <GoogleFontSection config={config} onPatch={onPatch} />

      <ToggleSettingRow
        id="toggle-mongodb"
        title="MongoDB + Mongoose"
        description="Default database — installs mongoose and adds MongoDB rules to AGENTS.md"
        checked={config.database === "mongodb-mongoose"}
        onCheckedChange={(enabled) =>
          onPatch({ database: enabled ? "mongodb-mongoose" : "none" })
        }
      />

      <div className="space-y-3">
        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
          <ToggleSettingRow
            id="toggle-state-mgmt"
            title="State Management"
            description="Off by default — enable to pick Zustand or Redux Toolkit"
            checked={config.stateManagement !== "none"}
            onCheckedChange={(enabled) =>
              onPatch({ stateManagement: enabled ? "zustand" : "none" })
            }
          />
          {config.stateManagement !== "none" ? (
            <SingleSelectGrid
              label="State Library"
              value={config.stateManagement}
              onChange={(stateManagement) => onPatch({ stateManagement })}
              options={STATE_OPTIONS}
              columns={2}
            />
          ) : null}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
          <ToggleSettingRow
            id="toggle-data-fetching"
            title="Data Fetching"
            description="Off by default — enable to pick TanStack Query, SWR, or Framework Native"
            checked={config.dataFetching !== "none"}
            onCheckedChange={(enabled) =>
              onPatch({ dataFetching: enabled ? "tanstack-query" : "none" })
            }
          />
          {config.dataFetching !== "none" ? (
            <SingleSelectGrid
              label="Fetching Strategy"
              value={config.dataFetching}
              onChange={(dataFetching) => onPatch({ dataFetching })}
              options={DATA_FETCHING_OPTIONS}
              columns={3}
            />
          ) : null}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
          <ToggleSettingRow
            id="toggle-forms-lib"
            title="Forms Library"
            description="Off by default — enable to add React Hook Form"
            checked={config.formManagement !== "none"}
            onCheckedChange={(enabled) =>
              onPatch({ formManagement: enabled ? "react-hook-form" : "none" })
            }
          />
          {config.formManagement !== "none" ? (
            <SingleSelectGrid
              label="Form Solution"
              value={config.formManagement}
              onChange={(formManagement) => onPatch({ formManagement })}
              options={FORM_OPTIONS}
              columns={2}
            />
          ) : null}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
          <ToggleSettingRow
            id="toggle-schema-validation"
            title="Schema Validation"
            description="Off by default — enable to pick Zod or Valibot"
            checked={config.schemaValidation !== "none"}
            onCheckedChange={(enabled) =>
              onPatch({ schemaValidation: enabled ? "zod" : "none" })
            }
          />
          {config.schemaValidation !== "none" ? (
            <SingleSelectGrid
              label="Validation Library"
              value={config.schemaValidation}
              onChange={(schemaValidation) => onPatch({ schemaValidation })}
              options={VALIDATION_OPTIONS}
              columns={2}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
