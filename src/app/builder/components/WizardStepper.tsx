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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {activeStep === "summary"
            ? "Configuration Complete · Ready to Export"
            : `Step ${activeIdx + 1} of ${WIZARD_STEPS.length} · ${WIZARD_STEPS[activeIdx]?.title}`}
        </span>
        <span className="font-mono">{progressPercent}%</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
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
                "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isPassed
                    ? "border-primary/30 bg-primary/8 text-foreground hover:bg-primary/15"
                    : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {isPassed && !isCurrent ? (
                <CheckCircle2
                  className="size-3 text-primary"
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
            "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-colors",
            activeStep === "summary"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15",
          )}
        >
          <Sparkles className="size-3" aria-hidden="true" />
          <span>Summary{issueCount > 0 ? ` (${issueCount})` : ""}</span>
        </button>
      </div>
    </div>
  );
}
