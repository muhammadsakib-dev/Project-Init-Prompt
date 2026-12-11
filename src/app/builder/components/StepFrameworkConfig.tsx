"use client";

import { Check, Copy, Terminal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCopyAction } from "@/lib/clipboard";
import type { SetupConfigPatch } from "@/lib/reconcile-config";
import { LINTER_OPTIONS } from "@/registry";
import type { ProjectSetupConfig } from "@/types";
import { SingleSelectGrid, ToggleSettingRow } from "./OptionCards";

export function StepFrameworkConfig({
  config,
  createCommand,
  onPatch,
}: {
  config: ProjectSetupConfig;
  createCommand: string;
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const { copyState, triggerCopy } = useCopyAction(createCommand);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SingleSelectGrid
          label="Language"
          value={config.language}
          onChange={(language) => onPatch({ language })}
          options={[
            {
              id: "ts",
              label: "TypeScript",
              description: "Strict type safety across routes and APIs",
              recommended: true,
            },
            {
              id: "js",
              label: "JavaScript",
              description: "Standard ES modules without TS compilation",
            },
          ]}
          columns={2}
        />

        <SingleSelectGrid
          label="Styling Engine"
          value={config.tailwind ? "tailwind" : "css"}
          onChange={(val) => onPatch({ tailwind: val === "tailwind" })}
          options={[
            {
              id: "tailwind",
              label: "Tailwind CSS v4",
              description: "Utility-first styling (--tailwind)",
              recommended: true,
            },
            {
              id: "css",
              label: "Plain CSS / Modules",
              description: "No Tailwind setup (--no-tailwind)",
            },
          ]}
          columns={2}
        />
      </div>

      <SingleSelectGrid
        label="Linter & Formatter (Official CLI)"
        value={config.linter}
        onChange={(linter) => onPatch({ linter })}
        options={LINTER_OPTIONS}
        columns={3}
      />

      {config.framework === "nextjs" ? (
        <div className="space-y-4 rounded-xl border border-border bg-muted/25 p-4">
          <SingleSelectGrid
            label="Next.js Router Mode"
            value={config.nextjs.router}
            onChange={(router) => onPatch({ nextjs: { router } })}
            options={[
              {
                id: "app",
                label: "App Router",
                description: "Server Components, layouts & Route Handlers",
                recommended: true,
              },
              {
                id: "pages",
                label: "Pages Router",
                description: "Classic pages/ file-system routing",
              },
              {
                id: "api",
                label: "API-Only (--api)",
                description: "Route Handlers only, no React UI pages",
              },
            ]}
            columns={3}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ToggleSettingRow
              id="toggle-src-dir"
              title="Use src/ Directory"
              description="--src-dir / --no-src-dir"
              checked={config.srcDir}
              onCheckedChange={(srcDir) => onPatch({ srcDir })}
            />
            <ToggleSettingRow
              id="next-turbopack"
              title="Turbopack Bundler"
              description="--turbopack vs --webpack"
              checked={config.nextjs.turbopack}
              onCheckedChange={(turbopack) =>
                onPatch({ nextjs: { turbopack } })
              }
            />
            <ToggleSettingRow
              id="next-cache"
              title="Cache Components"
              description="Explicit use cache (--cache-components)"
              checked={config.nextjs.cacheComponents}
              disabled={config.nextjs.router !== "app"}
              onCheckedChange={(cacheComponents) =>
                onPatch({ nextjs: { cacheComponents } })
              }
            />
            <ToggleSettingRow
              id="next-compiler"
              title="React Compiler"
              description="Automatic memoization (--react-compiler)"
              checked={config.nextjs.reactCompiler}
              onCheckedChange={(reactCompiler) =>
                onPatch({ nextjs: { reactCompiler } })
              }
            />
            <ToggleSettingRow
              id="next-agents-md"
              title="Next.js Official AGENTS.md"
              description="Bundled docs block (--agents-md)"
              checked={config.nextjs.agentsMd}
              onCheckedChange={(agentsMd) => onPatch({ nextjs: { agentsMd } })}
            />
            <ToggleSettingRow
              id="next-agent-feedback"
              title="Next.js Agent Feedback"
              description="Anonymized feedback (--agent-feedback)"
              checked={config.nextjs.agentFeedback}
              onCheckedChange={(agentFeedback) =>
                onPatch({ nextjs: { agentFeedback } })
              }
            />
            <ToggleSettingRow
              id="next-empty"
              title="Empty Starter (--empty)"
              description="Skip demo boilerplate UI on home page"
              checked={config.nextjs.empty}
              onCheckedChange={(empty) => onPatch({ nextjs: { empty } })}
            />
            <ToggleSettingRow
              id="next-git"
              title="Initialize Git Repository"
              description="Disable to pass --disable-git"
              checked={!config.nextjs.disableGit}
              onCheckedChange={(initGit) =>
                onPatch({ nextjs: { disableGit: !initGit } })
              }
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="import-alias-input"
              className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
            >
              Import Alias (--import-alias)
            </label>
            <Input
              id="import-alias-input"
              value={config.importAlias}
              onChange={(e) => onPatch({ importAlias: e.target.value })}
              placeholder="@/*"
              className="max-w-xs font-mono text-sm"
            />
          </div>
        </div>
      ) : null}

      {config.framework === "react-vite" ? (
        <div className="space-y-4 rounded-xl border border-border bg-muted/25 p-4">
          <SingleSelectGrid
            label="React (Vite) Routing"
            value={config.reactVite.router}
            onChange={(router) => onPatch({ reactVite: { router } })}
            options={[
              { id: "react-router", label: "React Router", recommended: true },
              { id: "tanstack-router", label: "TanStack Router" },
              { id: "none", label: "Single Page / No Router" },
            ]}
            columns={3}
          />
          <ToggleSettingRow
            id="vite-swc"
            title="Use SWC Compiler"
            description="Scaffold with react-swc-ts instead of Babel"
            checked={config.reactVite.swc}
            onCheckedChange={(swc) => onPatch({ reactVite: { swc } })}
          />
        </div>
      ) : null}

      {config.framework === "nuxt" ? (
        <div className="rounded-xl border border-border bg-muted/25 p-4">
          <ToggleSettingRow
            id="vue-pinia"
            title="Pinia Store Module"
            description="Official Vue & Nuxt reactive store"
            checked={config.vueNuxt.pinia}
            onCheckedChange={(pinia) => onPatch({ vueNuxt: { pinia } })}
          />
        </div>
      ) : null}

      <div className="space-y-1.5 rounded-xl border border-ph-code-border bg-ph-code-bg p-3">
        <div className="flex items-center justify-between gap-2 text-xs text-ph-code-muted">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Terminal className="size-3.5 text-primary" aria-hidden="true" />
            <span>Live Scaffold CLI Preview</span>
          </span>
          <button
            type="button"
            onClick={triggerCopy}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            {copyState === "copied" ? (
              <>
                <Check className="size-3" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-ph-code-text">
          <code>{createCommand}</code>
        </pre>
      </div>
    </div>
  );
}
