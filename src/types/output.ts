import type { ProjectSetupConfig, WizardStepId } from "./builder";

export interface CompatibilityIssue {
  id: string;
  severity: "warning" | "info";
  step: WizardStepId;
  title: string;
  detail: string;
  suggestion?: string;
}

export interface GeneratedFileItem {
  id: string;
  path: string;
  label: string;
  language: string;
  description: string;
  content: string;
}

export interface DirectoryPurposeItem {
  path: string;
  purpose: string;
  keyFiles: string;
}

export interface PackageRegistryMeta {
  name: string;
  role: string;
  scope: "frontend" | "backend" | "shared" | "dev";
  npmUrl: string;
}

export interface DirectAgentsFile {
  id: string;
  filename: string;
  content: string;
}

export interface FeaturePromptItem {
  id: string;
  label: string;
  description: string;
  filename: string;
  content: string;
}

export interface DailyCommandRow {
  id: string;
  task: string;
  frontendCommand: string;
  backendCommand: string | null;
}

export interface GeneratedBuilderOutput {
  stackBadges: string[];
  issues: CompatibilityIssue[];
  createCommand: string;
  installFrontendCommand: string;
  installBackendCommand: string | null;
  runCommands: string[];
  dailyCommands: DailyCommandRow[];
  configFiles: GeneratedFileItem[];
  frontendEnvExample: string | null;
  backendEnvExample: string | null;
  folderTree: string;
  directoryGuide: DirectoryPurposeItem[];
  agentMasterPrompt: string;
  agentRulesOnlyPrompt: string;
  directAgentsFiles: DirectAgentsFile[];
  featurePrompts: FeaturePromptItem[];
  verifiedPackages: PackageRegistryMeta[];
}

export interface ProjectTemplateItem {
  id: string;
  order: string;
  name: string;
  category: "fullstack" | "frontend" | "saas" | "backend-api";
  summary: string;
  description: string;
  recommended?: boolean;
  config: ProjectSetupConfig;
}

export interface SavedUserTemplate {
  id: string;
  name: string;
  summary: string;
  createdAt: string;
  config: ProjectSetupConfig;
}
