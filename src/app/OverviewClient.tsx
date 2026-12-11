"use client";

import { ArrowRight, FileText, FolderTree, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Kbd, PageHeader, StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBuilderOutput } from "@/lib/builder-workspace";
import { openCommandPalette } from "@/lib/ui-preferences";
import { getFrameworkMeta } from "@/registry";
import { OverviewModules } from "./OverviewModules";

export function OverviewClient() {
  const router = useRouter();
  const { config, output, workspace } = useBuilderOutput();

  useEffect(() => {
    const search = window.location.search;
    if (search.includes("cfg=")) {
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
        description="Configure your preferred stack once and get clean manual setup commands, config files, and AGENTS.md clean-code rules — entirely in your browser."
        actions={
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/builder" />}
            className="gap-1.5"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>New project setup</span>
          </Button>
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
              <FileText className="size-3.5" aria-hidden="true" />
              <span>AGENTS.md Rules</span>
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
              Jump to any page or copy manual commands and AGENTS.md from
              anywhere.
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

      <OverviewModules />
    </div>
  );
}
