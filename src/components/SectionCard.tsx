"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";

interface SectionCardProps {
  headingId: string;
  title: string;
  summary: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function SectionCard({
  headingId,
  title,
  summary,
  defaultOpen = true,
  children,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="gap-0 bg-ph-glass py-0 backdrop-blur-sm">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full text-left transition-colors duration-150 hover:bg-muted/35">
          <CardHeader className="flex flex-row items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0 space-y-0.5">
              <CardTitle
                id={headingId}
                className="text-[15px] font-semibold tracking-tight"
              >
                {title}
              </CardTitle>
              <CardDescription className="truncate font-mono text-xs">
                {summary}
              </CardDescription>
            </div>
            <span
              aria-hidden="true"
              className={`flex size-7 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
                isOpen
                  ? "border-ph-accent-border/45 bg-accent text-accent-foreground"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              {isOpen ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </span>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <Separator className="opacity-70" />
          <CardContent className="space-y-4 px-4 py-4">{children}</CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
