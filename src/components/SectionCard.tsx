"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useState } from "react";

interface SectionCardProps {
  headingId: string;
  title: string;
  summary: string;
  badge?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function SectionCard({
  headingId,
  title,
  summary,
  badge,
  defaultOpen = true,
  children,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-ph-border bg-ph-surface shadow-sm transition-colors duration-150 hover:border-ph-accent-border/50"
    >
      <div className="flex items-start justify-between gap-3 p-5">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex min-h-[36px] min-w-0 flex-1 items-start justify-between gap-3 text-left"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={headingId}
                className="text-[18px] font-semibold text-ph-text"
              >
                {title}
              </h2>
              {badge && (
                <span className="rounded-full border border-ph-accent-border/40 bg-ph-accent-soft px-2.5 py-0.5 font-mono text-xs font-medium text-ph-accent-text">
                  {badge}
                </span>
              )}
            </div>
            <p className="truncate font-mono text-xs text-ph-muted">
              {summary}
            </p>
          </div>

          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
              isOpen
                ? "border-ph-accent-border/40 bg-ph-accent-soft text-ph-accent-text"
                : "border-ph-border bg-ph-bg text-ph-muted"
            }`}
          >
            {isOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>
      </div>

      {isOpen && (
        <div className="space-y-4 border-t border-ph-border p-5">
          {children}
        </div>
      )}
    </section>
  );
}
