"use client";

import { Input } from "@/components/ui/input";
import type { SetupConfigPatch } from "@/lib/reconcile-config";
import {
  BACKEND_ARCHITECTURES,
  FRAMEWORKS,
  getFrameworkMeta,
  PACKAGE_MANAGERS,
} from "@/registry";
import type { ProjectSetupConfig } from "@/types";
import { SingleSelectGrid } from "./OptionCards";

export function StepFoundation({
  config,
  onPatch,
}: {
  config: ProjectSetupConfig;
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const fw = getFrameworkMeta(config.framework);
  const backendOptions = BACKEND_ARCHITECTURES.filter(
    (b) => b.id !== "native-fullstack" || fw.supportsNativeFullstack,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <label
          htmlFor="project-slug-input"
          className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
        >
          Project Folder Slug
        </label>
        <Input
          id="project-slug-input"
          value={config.projectName}
          onChange={(e) => onPatch({ projectName: e.target.value })}
          placeholder="my-awesome-app"
          className="max-w-md font-mono text-sm"
        />
      </div>

      <SingleSelectGrid
        label="Core Framework"
        value={config.framework}
        onChange={(framework) => onPatch({ framework })}
        options={FRAMEWORKS.map((item) => ({
          id: item.id,
          label: item.label,
          description: item.tagline,
          recommended: item.recommended,
          meta: item.createSummary,
        }))}
        columns={3}
      />

      <SingleSelectGrid
        label="Package Manager"
        value={config.packageManager}
        onChange={(packageManager) => onPatch({ packageManager })}
        options={PACKAGE_MANAGERS.map((pm) => ({
          id: pm.id,
          label: pm.label,
          description: pm.description,
          recommended: pm.recommended,
          meta: `${pm.installCmd} · ${pm.lockfile}`,
        }))}
        columns={2}
      />

      <SingleSelectGrid
        label="Backend Architecture"
        value={config.backend}
        onChange={(backend) => onPatch({ backend })}
        options={backendOptions}
        columns={3}
      />
    </div>
  );
}
