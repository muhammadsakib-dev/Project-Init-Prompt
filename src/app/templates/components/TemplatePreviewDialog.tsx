"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import {
  ConfigFilesPanel,
  DailyCommandsPanel,
  OneClickLaunchpad,
} from "@/app/builder/components";
import { StackBadgeList } from "@/components";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateBuilderOutput } from "@/lib/generators";
import { encodeStackSearchParams } from "@/lib/stack-url";
import type { TemplateDisplayItem } from "./TemplateCard";

export function TemplatePreviewDialog({
  item,
  onClose,
}: {
  item: TemplateDisplayItem | null;
  onClose: () => void;
}) {
  const output = useMemo(
    () => (item ? generateBuilderOutput(item.config) : null),
    [item],
  );

  if (!item || !output) return null;

  const builderHref = `/builder?${encodeStackSearchParams(item.config)}`;
  const fileCount =
    output.configFiles.length +
    output.directAgentsFiles.length +
    (output.frontendEnvExample ? 1 : 0) +
    (output.backendEnvExample ? 1 : 0);

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden sm:max-w-4xl">
        <DialogHeader className="space-y-2 border-b border-border/70 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle>{item.name}</DialogTitle>
              <DialogDescription className="mt-1">
                {item.description}
              </DialogDescription>
            </div>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href={builderHref} />}
              className="gap-1"
            >
              <span>Customize in Builder</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
          <StackBadgeList items={output.stackBadges} />
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto py-2 pr-1">
          <OneClickLaunchpad config={item.config} output={output} />

          <Tabs defaultValue="files" className="space-y-4">
            <TabsList className="h-auto flex-wrap justify-start gap-1">
              <TabsTrigger value="files">
                Inspect Files ({fileCount})
              </TabsTrigger>
              <TabsTrigger value="daily">Daily & Day-2 Prompts</TabsTrigger>
            </TabsList>

            <TabsContent value="files">
              <ConfigFilesPanel output={output} />
            </TabsContent>
            <TabsContent value="daily">
              <DailyCommandsPanel output={output} />
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
