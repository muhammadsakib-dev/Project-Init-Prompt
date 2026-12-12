import type { WizardStepId } from "./builder";

export interface CompatibilityIssue {
  id: string;
  severity: "warning" | "info";
  step: WizardStepId;
  title: string;
  detail: string;
  suggestion?: string;
}

export interface DirectAgentsFile {
  id: string;
  filename: string;
  content: string;
}

export interface GeneratedBuilderOutput {
  stackBadges: string[];
  issues: CompatibilityIssue[];
  createCommand: string;
  installFrontendCommand: string;
  installBackendCommand: string | null;
  manualCommandsText: string;
  directAgentsFiles: DirectAgentsFile[];
}
