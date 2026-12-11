"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FRAMEWORKS } from "@/registry";
import type { FrameworkId } from "@/types";

export type CategoryFilter =
  | "all"
  | "saas"
  | "fullstack"
  | "frontend"
  | "backend-api"
  | "saved";

export function TemplatesFilterBar({
  query,
  onQueryChange,
  techFilter,
  onTechChange,
  category,
  onCategoryChange,
  filterChips,
}: {
  query: string;
  onQueryChange: (val: string) => void;
  techFilter: FrameworkId | "all";
  onTechChange: (val: FrameworkId | "all") => void;
  category: CategoryFilter;
  onCategoryChange: (val: CategoryFilter) => void;
  filterChips: { id: CategoryFilter; label: string }[];
}) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter by framework, UI library, database, or auth..."
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTechChange("all")}
            className={cn(
              "h-8 rounded-md border px-2.5 text-xs font-medium transition-colors",
              techFilter === "all"
                ? "border-primary bg-accent text-accent-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            All Tech
          </button>
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw.id}
              type="button"
              onClick={() => onTechChange(fw.id)}
              className={cn(
                "h-8 rounded-md border px-2.5 text-xs font-medium transition-colors",
                techFilter === fw.id
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-elevated hover:text-foreground",
              )}
            >
              {fw.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-t border-border pt-2.5">
        {filterChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => onCategoryChange(chip.id)}
            className={cn(
              "h-7 rounded-md border px-2.5 text-xs font-medium transition-colors",
              category === chip.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-elevated hover:text-foreground",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  );
}
