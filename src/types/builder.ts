export type PackageManagerId = "npm" | "pnpm" | "yarn" | "bun";

export type FrameworkId = "nextjs" | "react-vite";

export type BackendArchitectureId = "frontend-only" | "express-ts";

export type CodeLanguageId = "ts" | "js";

export type NextRouterMode = "app" | "pages" | "api";

export type LinterId = "biome" | "eslint" | "none";

export type UiLibraryId = "none" | "shadcn-ui" | "heroui" | "daisyui";

export type ShadcnBaseId = "base" | "radix";
export type ShadcnStyleId = "nova" | "vega" | "maia";
export type ShadcnBaseColorId = "neutral" | "stone" | "zinc";
export type ShadcnIconLibraryId = "lucide" | "tabler";

export type GoogleFontId =
  | "inter"
  | "geist"
  | "plus-jakarta-sans"
  | "dm-sans"
  | "poppins"
  | "roboto"
  | "outfit"
  | "manrope"
  | "space-grotesk"
  | "custom";

export type GoogleMonoFontId =
  | "none"
  | "geist-mono"
  | "jetbrains-mono"
  | "fira-code"
  | "ibm-plex-mono";

export interface GoogleFontConfig {
  enabled: boolean;
  sans: GoogleFontId;
  customSans: string;
  mono: GoogleMonoFontId;
}

export type AuthProviderId = "none" | "better-auth";

export type PaymentProviderId = "stripe" | "sslcommerz";

export type ProjectDirectoryId =
  | "components"
  | "features"
  | "hooks"
  | "lib"
  | "services"
  | "types"
  | "constants"
  | "config"
  | "styles"
  | "public";

export type DatabaseId = "none" | "mongodb-mongoose";

export type StateToolId = "none" | "zustand" | "redux-toolkit";

export type DataFetchingId = "none" | "tanstack-query" | "swr" | "native-fetch";

export type FormToolId = "none" | "react-hook-form";

export type ValidationToolId = "none" | "zod" | "valibot";

export type WizardStepId =
  | "foundation"
  | "framework-cli"
  | "ui-data"
  | "features-ops"
  | "summary";

export interface ShadcnConfig {
  base: ShadcnBaseId;
  style: ShadcnStyleId;
  baseColor: ShadcnBaseColorId;
  cssVariables: boolean;
  iconLibrary: ShadcnIconLibraryId;
  componentsDir: string;
  utilsDir: string;
  globalCssPath: string;
  importAlias: string;
  starterPrimitives: string[];
}

export interface NextjsConfig {
  router: NextRouterMode;
  turbopack: boolean;
  cacheComponents: boolean;
  reactCompiler: boolean;
  agentsMd: boolean;
  agentFeedback: boolean;
  empty: boolean;
  disableGit: boolean;
}

export interface ProjectSetupConfig {
  projectName: string;
  packageManager: PackageManagerId;
  framework: FrameworkId;
  language: CodeLanguageId;
  backend: BackendArchitectureId;
  tailwind: boolean;
  linter: LinterId;
  srcDir: boolean;
  importAlias: string;
  nextjs: NextjsConfig;
  reactVite: {
    router: "none" | "react-router" | "tanstack-router";
    swc: boolean;
  };
  uiLibrary: UiLibraryId;
  shadcn: ShadcnConfig;
  googleFont: GoogleFontConfig;
  authEnabled: boolean;
  authProvider: AuthProviderId;
  paymentsEnabled: boolean;
  paymentProviders: PaymentProviderId[];
  directories: ProjectDirectoryId[];
  database: DatabaseId;
  stateManagement: StateToolId;
  dataFetching: DataFetchingId;
  formManagement: FormToolId;
  schemaValidation: ValidationToolId;
  backendSecurity: boolean;
  pinoLogging: boolean;
  sentryMonitoring: boolean;
}
