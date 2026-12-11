"use client";

import {
  ArrowRight,
  Bot,
  FolderTree,
  LayoutTemplate,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Kbd, PageHeader, StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBuilderOutput, useBuilderWorkspace } from "@/lib/builder-workspace";
import { useSavedTemplates } from "@/lib/saved-templates";
import { encodeStackSearchParams } from "@/lib/stack-url";
import { toast } from "@/lib/toast";
import { openCommandPalette } from "@/lib/ui-preferences";
import { getFrameworkMeta } from "@/registry";
import { OverviewBlueprintsAndModules } from "./OverviewModules";

export function OverviewClient() {
  const router = useRouter();
  const { config, output, workspace } = useBuilderOutput();
  const { loadConfig } = useBuilderWorkspace();
  const { savedTemplates } = useSavedTemplates();

  useEffect(() => {
    const search = window.location.search;
    if (search.includes("cfg=") || search.includes("tpl=")) {
      router.replace(`/builder${search}`);
    }
  }, [router]);

  const fw = getFrameworkMeta(config.framework);
  const fileCount =
    output.configFiles.length +
    output.directAgentsFiles.length +
    (output.frontendEnvExample ? 1 : 0) +
    (output.backendEnvExample ? 1 : 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Workspace"
        title="Prompt Hub"
        description="Configure a web project once and generate AI-agent prompts, setup scripts, config files, and installer bundles — entirely in your browser."
        actions={
          <>
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/builder" />}
              className="gap-1.5"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>New project setup</span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/templates" />}
              className="gap-1.5"
            >
              <LayoutTemplate className="size-4" aria-hidden="true" />
              <span>Browse templates</span>
            </Button>
          </>
        }
      />

      <section
        aria-labelledby="active-config-heading"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-muted-foreground">
                  {workspace.updatedAt
                    ? "Active configuration"
                    : "Default starter configuration"}
                </p>
                <h2
                  id="active-config-heading"
                  className="font-mono text-base font-semibold text-foreground"
                >
                  {config.projectName}
                </h2>
              </div>
              <Badge variant="outline" className="font-mono text-[11px]">
                {fw.label} · {config.packageManager} · {fileCount} files
              </Badge>
            </div>
            <StackBadgeList items={output.stackBadges} maxVisible={7} />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/builder" />}
              className="gap-1.5"
            >
              <span>Continue in Builder</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/prompts" />}
              className="gap-1.5"
            >
              <Bot className="size-3.5" aria-hidden="true" />
              <span>Agent Prompts</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/files" />}
              className="gap-1.5"
            >
              <FolderTree className="size-3.5" aria-hidden="true" />
              <span>Generated Files</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-5">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              Quick shortcuts
            </h2>
            <p className="text-xs text-muted-foreground">
              Jump to any page, copy prompts or scripts, or load a starter
              template from anywhere.
            </p>
          </div>

          <dl className="divide-y divide-border text-xs">
            <div className="flex items-center justify-between py-2">
              <dt className="text-muted-foreground">Command palette</dt>
              <dd className="flex items-center gap-1">
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
              </dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-muted-foreground">Storage mode</dt>
              <dd className="font-mono text-foreground">Local browser only</dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="text-muted-foreground">Saved templates</dt>
              <dd className="font-mono text-foreground">
                {savedTemplates.length}
              </dd>
            </div>
          </dl>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openCommandPalette}
            className="w-full justify-between"
          >
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <Search className="size-3.5" aria-hidden="true" />
              <span>Open command palette…</span>
            </span>
            <span className="flex items-center gap-0.5">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </Button>
        </div>
      </section>

      {savedTemplates.length > 0 ? (
        <section aria-labelledby="saved-configs-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="saved-configs-heading"
              className="text-sm font-semibold text-foreground"
            >
              Recently saved configurations
            </h2>
            <Link
              href="/templates"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all in Templates Hub
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {savedTemplates.slice(0, 3).map((tpl) => (
              <Link
                key={tpl.id}
                href={`/builder?${encodeStackSearchParams(tpl.config)}`}
                className="group flex flex-col justify-between gap-2 rounded-xl border border-border bg-card p-4 transition-colors hover:border-ph-border-strong"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                      {tpl.name}
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      Saved
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {tpl.summary}
                  </p>
                </div>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {new Date(tpl.createdAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <OverviewBlueprintsAndModules
        onUseTemplate={(name, tplConfig) => {
          loadConfig(tplConfig);
          toast(`Loaded “${name}”`);
          router.push("/builder");
        }}
      />
    </div>
  );
}
