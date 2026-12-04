export type CustomBackendOption = "none" | "express-ts";

export type CustomUiLibrary = "daisyui" | "shadcn";

export type CustomDatabaseOption = "none" | "mongodb-mongoose";

export type CustomAuthOption = "none" | "better-auth";

export type CustomPaymentGatewayId = "sslcommerz" | "stripe";

export type CustomFileStructureOption = "feature-based" | "fullstack-split";

export type CustomMaxLinesOption = 250 | 300 | 350;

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
  backend: CustomBackendOption;
  uiLibrary: CustomUiLibrary;
  database: CustomDatabaseOption;
  auth: CustomAuthOption;
  payments: CustomPaymentGatewayId[];
  fileStructure: CustomFileStructureOption;
  maxFileLines: CustomMaxLinesOption;
  cleanCodeRules: CustomCleanCodeRuleId[];
  packages: CustomPackageId[];
}

export interface CustomizePackageOption {
  id: CustomPackageId;
  label: string;
  description: string;
  group: "ui-extras" | "state-forms" | "backend-services";
  requiresBackend: boolean;
}

export interface DailyCommandRow {
  id: string;
  task: string;
  frontendCommand: string;
  backendCommand: string;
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
}
