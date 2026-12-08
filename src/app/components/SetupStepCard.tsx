"use client";

import { ChevronDown, ChevronUp, KeyRound } from "lucide-react";
import { CodeBlock } from "@/components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { SetupCommandBlock } from "@/lib/setup-blocks";

interface SetupStepCardProps {
  block: SetupCommandBlock;
  index: number;
  checkboxId: string;
  done: boolean;
  isNext: boolean;
  collapsed: boolean;
  hasGeneratedSecret: boolean;
  onGenerateSecret: () => void;
  onToggleCollapse: (open: boolean) => void;
  onToggleStep: () => void;
  onCompleteStep: () => void;
}

export function SetupStepCard({
  block,
  index,
  checkboxId,
  done,
  isNext,
  collapsed,
  hasGeneratedSecret,
  onGenerateSecret,
  onToggleCollapse,
  onToggleStep,
  onCompleteStep,
}: SetupStepCardProps) {
  const supportsSecretGen =
    block.language === "dotenv" &&
    block.content.includes("BETTER_AUTH_SECRET=");

  return (
    <Collapsible
      id={`setup-step-${block.id}`}
      open={!collapsed}
      onOpenChange={onToggleCollapse}
      className={`space-y-2.5 rounded-xl border p-3 transition-colors duration-150 ${
        done
          ? "border-ph-success-border/50 bg-ph-success-soft/35"
          : isNext
            ? "border-ph-accent-border/70 bg-card/80"
            : "border-border/80 bg-card/65"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={checkboxId}
          className="flex min-h-[34px] min-w-0 flex-1 cursor-pointer items-center gap-2.5"
        >
          <Checkbox
            id={checkboxId}
            checked={done}
            onCheckedChange={onToggleStep}
          />
          <span
            className={`truncate text-sm font-medium ${
              done ? "text-muted-foreground line-through" : "text-foreground"
            }`}
          >
            0{index + 1}. {block.label}
          </span>
        </label>

        <div className="flex items-center gap-1.5">
          {supportsSecretGen && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={onGenerateSecret}
              className="h-7 gap-1 bg-card/80 font-mono text-[11px] text-accent-foreground"
            >
              <KeyRound className="size-3" aria-hidden="true" />
              <span>{hasGeneratedSecret ? "Regen Secret" : "Gen Secret"}</span>
            </Button>
          )}

          {done ? (
            <Badge
              variant="outline"
              className="border-ph-success-border/50 bg-ph-success-soft font-mono text-[11px] text-ph-success-text"
            >
              Done
            </Badge>
          ) : (
            isNext && (
              <Badge
                variant="outline"
                className="border-ph-accent-border/45 bg-accent font-mono text-[11px] text-accent-foreground"
              >
                Next
              </Badge>
            )
          )}

          <CollapsibleTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={
                  collapsed
                    ? `Expand ${block.label}`
                    : `Collapse ${block.label}`
                }
                className="size-8 bg-card/80 text-muted-foreground hover:text-foreground"
              />
            }
          >
            {collapsed ? (
              <ChevronDown className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronUp className="size-3.5" aria-hidden="true" />
            )}
          </CollapsibleTrigger>
        </div>
      </div>

      <CollapsibleContent>
        <CodeBlock
          label={block.codeLabel}
          language={block.language}
          variant="command"
          content={block.content}
          downloadName={block.downloadName}
          copyLabel={done ? "Copy Again" : "Copy & Done"}
          onCopySuccess={onCompleteStep}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
