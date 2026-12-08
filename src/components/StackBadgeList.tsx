"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StackBadgeListProps {
  items: string[];
  maxVisible?: number;
}

export function StackBadgeList({ items, maxVisible }: StackBadgeListProps) {
  const [expanded, setExpanded] = useState(false);
  const limit = expanded || !maxVisible ? items.length : maxVisible;
  const visibleItems = items.slice(0, limit);
  const remainingCount = Math.max(0, items.length - visibleItems.length);

  return (
    <ul
      className="flex flex-wrap items-center gap-1.5"
      aria-label="Selected tech stack"
    >
      {visibleItems.map((tech, index) => (
        <li key={tech}>
          <Badge
            variant={index < 2 ? "secondary" : "outline"}
            className={`rounded-md font-mono text-[11px] font-medium ${
              index < 2
                ? "border-ph-accent-border/40 bg-accent text-accent-foreground"
                : "bg-muted/60 text-muted-foreground"
            }`}
          >
            {tech}
          </Badge>
        </li>
      ))}
      {remainingCount > 0 && (
        <li>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setExpanded(true)}
            className="h-5 rounded-md px-2 font-mono text-[11px] text-accent-foreground"
          >
            +{remainingCount} more
          </Button>
        </li>
      )}
      {expanded && maxVisible && items.length > maxVisible && (
        <li>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setExpanded(false)}
            className="h-5 rounded-md px-1.5 font-mono text-[11px] text-muted-foreground"
          >
            Show less
          </Button>
        </li>
      )}
    </ul>
  );
}
