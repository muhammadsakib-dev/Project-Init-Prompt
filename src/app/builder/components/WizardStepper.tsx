"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { WIZARD_STEPS } from "@/registry";
import type { WizardStepId } from "@/types";

export function WizardStepper({
  activeStep,
  onSelectStep,
  issueCount,
}: {
  activeStep: WizardStepId;
  onSelectStep: (step: WizardStepId) => void;
  issueCount: number;
}) {
  const activeIdx = WIZARD_STEPS.findIndex((s) => s.id === activeStep);
  const progressPercent =
    activeStep === "summary"
      ? 100
      : Math.round(((activeIdx + 1) / WIZARD_STEPS.length) * 100);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {activeStep === "summary"
            ? "Ready — Setup Commands & AGENTS.md"
            : `Step ${activeIdx + 1} of ${WIZARD_STEPS.length} · ${WIZARD_STEPS[activeIdx]?.title}`}
        </span>
        <span className="font-mono text-[11px]">{progressPercent}%</span>
      </div>

      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {WIZARD_STEPS.map((step, index) => {
          const isCurrent = step.id === activeStep;
          const isPassed = activeStep === "summary" || index < activeIdx;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep(step.id)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : isPassed
                    ? "border-primary/25 bg-primary/8 text-foreground hover:bg-primary/14"
                    : "border-transparent bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {isPassed && !isCurrent ? (
                <CheckCircle2
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <span className="font-mono text-[11px] opacity-80">
                  {step.order}
                </span>
              )}
              <span>{step.shortTitle}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onSelectStep("summary")}
          className={cn(
            "ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors",
            activeStep === "summary"
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-primary/35 bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          <Sparkles className="size-3.5" aria-hidden="true" />
          <span>
            Commands &amp; AGENTS.md{issueCount > 0 ? ` (${issueCount})` : ""}
          </span>
        </button>
      </div>
    </div>
  );
}
