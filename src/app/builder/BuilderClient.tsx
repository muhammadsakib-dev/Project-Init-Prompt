"use client";

import {
  ArrowLeft,
  ArrowRight,
  LayoutTemplate,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBuilderWorkspace } from "@/lib/builder-workspace";
import { generateBuilderOutput } from "@/lib/generators";
import {
  reconcileSetupConfig,
  type SetupConfigPatch,
} from "@/lib/reconcile-config";
import { useSavedTemplates } from "@/lib/saved-templates";
import { parseStackFromSearch } from "@/lib/stack-url";
import { toast } from "@/lib/toast";
import { WIZARD_STEPS } from "@/registry";
import type { ProjectSetupConfig, WizardStepId } from "@/types";
import {
  LiveSummaryRail,
  QuickPresetsBar,
  StepBlueprintBrief,
  StepFeaturesOps,
  StepFoundation,
  StepFrameworkConfig,
  StepUiAndData,
  SummaryOutputHub,
  WizardStepper,
} from "./components";

export function BuilderClient() {
  const { workspace, setWorkspace, resetWorkspace } = useBuilderWorkspace();
  const [undoBanner, setUndoBanner] = useState<{
    prevConfig: ProjectSetupConfig;
    message: string;
  } | null>(null);
  const { saveTemplate } = useSavedTemplates();
  const parsedUrlRef = useRef(false);

  useEffect(() => {
    if (parsedUrlRef.current) return;
    parsedUrlRef.current = true;
    const restored = parseStackFromSearch(window.location.search);
    if (restored) {
      setWorkspace({
        config: restored.config,
        step: restored.jumpToSummary ? "summary" : "foundation",
      });
      window.history.replaceState(null, "", window.location.pathname);
      toast("Configuration loaded from link", { variant: "info" });
    }
  }, [setWorkspace]);

  const { config, step } = workspace;
  const output = useMemo(() => generateBuilderOutput(config), [config]);

  const handlePatch = (patch: SetupConfigPatch) => {
    setWorkspace((prev) => {
      const reconciled = reconcileSetupConfig(prev.config, patch);
      if (reconciled.changeSummary) {
        setUndoBanner({
          prevConfig: prev.config,
          message: reconciled.changeSummary,
        });
      }
      return { ...prev, config: reconciled.config };
    });
  };

  const handleApplyPreset = (presetConfig: ProjectSetupConfig) => {
    setUndoBanner(null);
    setWorkspace((prev) => ({
      config: presetConfig,
      step: prev.step === "summary" ? "summary" : "framework-cli",
    }));
    toast("Preset applied", { description: presetConfig.projectName });
  };

  const handleUndo = () => {
    if (!undoBanner) return;
    const prevConfig = undoBanner.prevConfig;
    setWorkspace((prev) => ({ ...prev, config: prevConfig }));
    setUndoBanner(null);
  };

  const setStep = (nextStep: WizardStepId) => {
    setWorkspace((prev) => ({ ...prev, step: nextStep }));
  };

  const stepIndex = WIZARD_STEPS.findIndex((s) => s.id === step);
  const currentStepMeta = WIZARD_STEPS[stepIndex] ?? WIZARD_STEPS[0];
  const isLastStep = stepIndex === WIZARD_STEPS.length - 1;

  const handlePrevStep = () => {
    if (stepIndex > 0) setStep(WIZARD_STEPS[stepIndex - 1].id);
  };

  const handleNextStep = () => {
    setStep(isLastStep ? "summary" : WIZARD_STEPS[stepIndex + 1].id);
  };

  const handleReset = () => {
    setUndoBanner(null);
    resetWorkspace();
    toast("Builder reset to defaults", { variant: "info" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Setup Builder"
        title="Configure your project"
        description="Pick a framework, stack, and conventions once. Prompt Hub generates the CLI script, config files, AGENTS.md, and agent prompts."
        actions={
          <>
            <Button
              variant="outline"
              size="lg"
              onClick={handleReset}
              className="gap-1.5"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              render={<Link href="/templates" />}
              className="gap-1.5"
            >
              <LayoutTemplate className="size-3.5" aria-hidden="true" />
              <span>Templates</span>
            </Button>
          </>
        }
      />

      <QuickPresetsBar onSelectPreset={handleApplyPreset} />

      <WizardStepper
        activeStep={step}
        onSelectStep={setStep}
        issueCount={output.issues.length}
      />

      <AnimatePresence>
        {undoBanner ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Alert className="flex flex-wrap items-center justify-between gap-3 border-ph-accent-border bg-accent/60">
              <AlertDescription className="text-foreground">
                <strong className="font-medium">Auto-adjusted:</strong>{" "}
                {undoBanner.message}
              </AlertDescription>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleUndo}
                  className="gap-1.5"
                >
                  <Undo2 className="size-3.5" aria-hidden="true" />
                  <span>Undo</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setUndoBanner(null)}
                >
                  Dismiss
                </Button>
              </div>
            </Alert>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {step === "summary" ? (
        <SummaryOutputHub
          config={config}
          output={output}
          onBackToWizard={(target) => setStep(target ?? "blueprint")}
          onSaveTemplate={(name) => {
            saveTemplate(
              name,
              output.stackBadges.slice(0, 5).join(" · "),
              config,
            );
            toast("Template saved", {
              description: "Find it under Templates Hub → My Saved.",
            });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section
            aria-labelledby="active-step-title"
            className="overflow-hidden rounded-xl border border-border bg-card lg:col-span-8"
          >
            <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    {currentStepMeta.order}/
                    {String(WIZARD_STEPS.length).padStart(2, "0")}
                  </span>
                  <h2
                    id="active-step-title"
                    className="text-[15px] font-semibold text-foreground"
                  >
                    {currentStepMeta.title}
                  </h2>
                </div>
                <p className="text-[13px] text-muted-foreground">
                  {currentStepMeta.description}
                </p>
              </div>
              {currentStepMeta.optional ? (
                <Badge variant="secondary" className="text-[11px]">
                  Optional
                </Badge>
              ) : null}
            </header>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="px-5 py-5"
              >
                {step === "foundation" ? (
                  <StepFoundation config={config} onPatch={handlePatch} />
                ) : step === "framework-cli" ? (
                  <StepFrameworkConfig
                    config={config}
                    createCommand={output.createCommand}
                    onPatch={handlePatch}
                  />
                ) : step === "ui-data" ? (
                  <StepUiAndData config={config} onPatch={handlePatch} />
                ) : step === "features-ops" ? (
                  <StepFeaturesOps
                    config={config}
                    issues={output.issues}
                    onPatch={handlePatch}
                  />
                ) : (
                  <StepBlueprintBrief config={config} onPatch={handlePatch} />
                )}
              </motion.div>
            </AnimatePresence>

            <footer className="flex items-center justify-between gap-3 border-t border-border bg-elevated/40 px-5 py-3">
              <Button
                variant="outline"
                size="lg"
                onClick={handlePrevStep}
                disabled={stepIndex <= 0}
                className="gap-1.5"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
              <Button size="lg" onClick={handleNextStep} className="gap-1.5">
                <span>{isLastStep ? "Review & generate" : "Continue"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </footer>
          </section>

          <div className="lg:col-span-4">
            <LiveSummaryRail
              config={config}
              output={output}
              onJumpToStep={setStep}
              onOpenSummary={() => setStep("summary")}
            />
          </div>
        </div>
      )}
    </div>
  );
}
