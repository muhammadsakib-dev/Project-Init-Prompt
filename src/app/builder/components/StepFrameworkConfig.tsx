"use client";

import { Check, Copy, Terminal } from "lucide-react";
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

          <p className="rounded-lg border border-border/70 bg-background/70 px-3 py-2 text-xs text-muted-foreground">
            <strong className="font-medium text-foreground">
              Fixed defaults:
            </strong>{" "}
            Tailwind CSS, Biome, React Compiler, Turbopack, Empty Starter (
            <code className="font-mono text-foreground">--empty</code>), Git
            init, <code className="font-mono text-foreground">src/</code>{" "}
            directory, <code className="font-mono text-foreground">@/*</code>{" "}
            import alias,{" "}
            <code className="font-mono text-foreground">AGENTS.md</code>{" "}
            (feedback disabled).
          </p>
        </div>
      ) : null}

      {config.framework === "react-vite" ? (
        <>
          <SingleSelectGrid
            label="Linter & Formatter"
            value={config.linter}
            onChange={(linter) => onPatch({ linter })}
            options={LINTER_OPTIONS}
            columns={3}
          />

          <div className="space-y-4 rounded-xl border border-border bg-muted/25 p-4">
            <SingleSelectGrid
              label="React (Vite) Routing"
              value={config.reactVite.router}
              onChange={(router) => onPatch({ reactVite: { router } })}
              options={[
                {
                  id: "react-router",
                  label: "React Router",
                  recommended: true,
                },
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
        </>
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
