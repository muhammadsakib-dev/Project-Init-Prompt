"use client";

import type { SetupConfigPatch } from "@/lib/reconcile-config";
import { getCompatiblePatterns, PROJECT_DIRECTORIES } from "@/registry";
import type { ProjectDirectoryId, ProjectSetupConfig } from "@/types";
import {
  MultiSelectGrid,
  SingleSelectGrid,
  ToggleSettingRow,
} from "./OptionCards";

export function StepBlueprintBrief({
  config,
  onPatch,
}: {
  config: ProjectSetupConfig;
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const patterns = getCompatiblePatterns(config.backend);

  const toggleDirectory = (dirId: ProjectDirectoryId) => {
    const next = config.directories.includes(dirId)
      ? config.directories.filter((id) => id !== dirId)
      : [...config.directories, dirId];
    onPatch({ directories: next });
  };

  return (
    <div className="space-y-6">
      <SingleSelectGrid
        label="Architecture Pattern (Merged into 1-Click Prompt)"
        value={config.architecturePattern}
        onChange={(architecturePattern) => onPatch({ architecturePattern })}
        options={patterns}
        columns={2}
      />

      <MultiSelectGrid<ProjectDirectoryId>
        idPrefix="proj-dir"
        label="Directories to Scaffold & Document"
        values={config.directories}
        onToggle={toggleDirectory}
        options={PROJECT_DIRECTORIES.map((dir) => ({
          id: dir.id,
          label: dir.label,
          description: dir.purpose,
        }))}
        columns={2}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ToggleSettingRow
          id="toggle-project-agents"
          title="Include Project AGENTS.md Rules"
          description={
            config.framework === "nextjs" && config.nextjs.agentsMd
              ? "Appends rules below Next.js managed docs block"
              : "Generates custom AGENTS.md rules for coding agents"
          }
          checked={config.includeProjectAgentsMd}
          onCheckedChange={(includeProjectAgentsMd) =>
            onPatch({ includeProjectAgentsMd })
          }
        />

        <SingleSelectGrid
          label="Max Lines Per File Rule"
          value={String(config.maxFileLines)}
          onChange={(val) =>
            onPatch({ maxFileLines: Number(val) as 250 | 300 | 350 })
          }
          options={[
            { id: "250", label: "250 lines" },
            { id: "300", label: "300 lines", recommended: true },
            { id: "350", label: "350 lines" },
          ]}
          columns={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="app-purpose-input"
            className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            App Purpose (Optional)
          </label>
          <textarea
            id="app-purpose-input"
            rows={2}
            value={config.appPurpose}
            onChange={(e) => onPatch({ appPurpose: e.target.value })}
            placeholder="e.g. Multi-tenant analytics dashboard for SaaS billing."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="core-modules-input"
            className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            Core Modules (Optional)
          </label>
          <textarea
            id="core-modules-input"
            rows={2}
            value={config.coreModules}
            onChange={(e) => onPatch({ coreModules: e.target.value })}
            placeholder="e.g. Auth, team roles, billing checkout, usage metrics."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
