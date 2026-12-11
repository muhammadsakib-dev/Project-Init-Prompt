"use client";

import { ArrowUpRight, Bot, Check, Copy, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { StackBadgeList } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCopyAction } from "@/lib/clipboard";
import { generateBuilderOutput } from "@/lib/generators";
import { encodeStackSearchParams } from "@/lib/stack-url";
import type { ProjectSetupConfig } from "@/types";

export interface TemplateDisplayItem {
  id: string;
  order?: string;
  name: string;
  categoryLabel: string;
  summary: string;
  description: string;
  recommended?: boolean;
  isCustom?: boolean;
  config: ProjectSetupConfig;
}

export function TemplateCard({
  item,
  onPreview,
  onDelete,
}: {
  item: TemplateDisplayItem;
  onPreview: (item: TemplateDisplayItem) => void;
  onDelete?: (id: string) => void;
}) {
  const output = useMemo(
    () => generateBuilderOutput(item.config),
    [item.config],
  );
  const { copyState: promptState, triggerCopy: copyPrompt } = useCopyAction(
    output.agentMasterPrompt,
  );
  const { copyState: cliState, triggerCopy: copyCli } = useCopyAction(
    output.installFrontendCommand,
  );
  const builderHref = `/builder?${encodeStackSearchParams(item.config)}`;

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.order ? (
              <Badge variant="outline" className="font-mono text-[11px]">
                {item.order}
              </Badge>
            ) : null}
            <Badge variant="secondary" className="text-[11px]">
              {item.categoryLabel}
            </Badge>
            {item.recommended ? (
              <Badge className="text-[11px]">Recommended</Badge>
            ) : null}
          </div>
          {item.isCustom && onDelete ? (
            <button
              type="button"
              aria-label={`Delete ${item.name}`}
              onClick={() => onDelete(item.id)}
              className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">{item.name}</CardTitle>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <StackBadgeList items={output.stackBadges} maxVisible={5} />
      </CardContent>

      <CardFooter className="flex flex-col gap-2 border-t border-border/70 pt-3">
        <div className="flex w-full items-center gap-1.5">
          <Button size="sm" onClick={copyPrompt} className="flex-1 gap-1.5">
            {promptState === "copied" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Bot className="size-3.5" aria-hidden="true" />
            )}
            <span>
              {promptState === "copied" ? "Prompt Copied" : "Agent Prompt"}
            </span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={copyCli}
            className="gap-1 px-2.5"
          >
            {cliState === "copied" ? (
              <Check className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{cliState === "copied" ? "Copied" : "CLI"}</span>
          </Button>
        </div>

        <div className="flex w-full items-center justify-between gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onPreview(item)}
            className="gap-1.5 px-2 text-xs"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span>Preview & Export</span>
          </Button>

          <Button
            size="sm"
            variant="secondary"
            nativeButton={false}
            render={<Link href={builderHref} />}
            className="gap-1 text-xs"
          >
            <span>Use template</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
