export type CustomPackageManager = "pnpm" | "bun";

export type CustomBackendOption = "none" | "nextjs-fullstack" | "express-ts";

export type CustomUiLibrary = "daisyui" | "shadcn";

export type CustomDatabaseOption =
  | "none"
  | "mongodb-mongoose"
  | "postgres-drizzle"
  | "postgres-prisma";

export type CustomAuthOption = "none" | "better-auth";

export type CustomPaymentGatewayId = "sslcommerz" | "stripe";

export type CustomFileStructureOption = "feature-based" | "fullstack-split";

export type CustomMaxLinesOption = 250 | 300 | 350;

export type CustomDeployTarget = "vercel" | "docker-vps";

export type CustomCleanCodeRuleId =
  | "zero-dead-code"
  | "strict-no-any"
  | "library-priority"
  | "no-auto-git-build";

export type CustomPackageId =
  | "lucide"
  | "motion"
  | "recharts"
  | "rhf-zod"
  | "zustand"
  | "tanstack-query"
  | "cloudinary"
  | "resend"
  | "backend-security";

export interface CustomizeSelections {
  projectName: string;
  packageManager: CustomPackageManager;
  backend: CustomBackendOption;
  uiLibrary: CustomUiLibrary;
  database: CustomDatabaseOption;
  auth: CustomAuthOption;
  payments: CustomPaymentGatewayId[];
  fileStructure: CustomFileStructureOption;
  maxFileLines: CustomMaxLinesOption;
  deployTarget: CustomDeployTarget;
  cleanCodeRules: CustomCleanCodeRuleId[];
  packages: CustomPackageId[];
  appPurpose: string;
  coreModules: string;
}

export interface CustomizePackageOption {
  id: CustomPackageId;
  label: string;
  description: string;
  group: "ui-extras" | "state-forms" | "backend-services";
  requiresBackend: boolean;
}

export interface SavedCustomPreset {
  id: string;
  label: string;
  selections: CustomizeSelections;
  createdAt: string;
}

export interface PackageRegistryMeta {
  name: string;
  role: string;
  scope: "frontend" | "backend" | "shared";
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
  backendCommand: string;
  isCustom?: boolean;
}

export interface DailyCommandsData {
  title: string;
  note: string;
  rows: DailyCommandRow[];
}

export interface GeneratedCustomizeOutput {
  stackBadges: string[];
  frontendCommand: string;
  backendCommand: string | null;
  frontendEnvExample: string | null;
  backendEnvExample: string | null;
  folderTree: string;
  initPrompt: string;
  metaPrompt: string;
  directAgentsFiles: DirectAgentsFile[];
  featurePrompts: FeaturePromptItem[];
  verifiedPackages: PackageRegistryMeta[];
}
