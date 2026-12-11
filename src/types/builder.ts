export type PackageManagerId = "npm" | "pnpm" | "yarn" | "bun";

export type FrameworkId = "nextjs" | "react-vite" | "nuxt";

export type BackendArchitectureId =
  | "frontend-only"
  | "native-fullstack"
  | "express-ts";

export type CodeLanguageId = "ts" | "js";

export type NextRouterMode = "app" | "pages" | "api";

export type LinterId = "biome" | "eslint" | "none";

export type UiLibraryId =
  | "none"
  | "shadcn-ui"
  | "heroui"
  | "nuxt-ui"
  | "shadcn-vue"
  | "daisyui";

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

export type AuthProviderId =
  | "none"
  | "better-auth"
  | "authjs"
  | "clerk"
  | "supabase";

export type AuthFeatureId =
  | "email-password"
  | "oauth-google-github"
  | "jwt-session"
  | "protected-routes"
  | "rbac"
  | "db-adapter";

export type PaymentProviderId =
  | "stripe"
  | "sslcommerz"
  | "lemon-squeezy"
  | "paddle";

export type DockerServiceId = "postgres" | "mongodb" | "redis";

export type QualityToolId =
  | "prettier"
  | "husky"
  | "lint-staged"
  | "commitlint"
  | "editorconfig"
  | "typecheck";

export type TestingToolId = "none" | "vitest" | "playwright" | "both";

export type ArchitecturePatternId =
  | "standard"
  | "feature-based"
  | "component-based"
  | "modular"
  | "domain-driven"
  | "clean"
  | "fullstack-split";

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
  | "tests"
  | "public";

export type DatabaseId =
  | "none"
  | "mongodb-mongoose"
  | "postgres-drizzle"
  | "postgres-prisma"
  | "supabase-db";

export type StateToolId = "none" | "zustand" | "pinia" | "redux-toolkit";

export type DataFetchingId = "none" | "tanstack-query" | "swr" | "native-fetch";

export type FormToolId = "none" | "react-hook-form" | "vee-validate";

export type ValidationToolId = "none" | "zod" | "valibot";

export type DeployTargetId = "vercel" | "docker-vps" | "cloudflare" | "netlify";

export type WizardStepId =
  | "foundation"
  | "framework-cli"
  | "ui-data"
  | "features-ops"
  | "blueprint"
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

export interface DockerConfig {
  enabled: boolean;
  generateDockerfile: boolean;
  generateCompose: boolean;
  environment: "development" | "production" | "both";
  multiStage: boolean;
  services: DockerServiceId[];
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
  includeProjectAgentsMd: boolean;
  nextjs: NextjsConfig;
  reactVite: {
    router: "none" | "react-router" | "tanstack-router";
    swc: boolean;
  };
  vueNuxt: {
    pinia: boolean;
  };
  uiLibrary: UiLibraryId;
  shadcn: ShadcnConfig;
  googleFont: GoogleFontConfig;
  authEnabled: boolean;
  authProvider: AuthProviderId;
  authFeatures: AuthFeatureId[];
  paymentsEnabled: boolean;
  paymentProviders: PaymentProviderId[];
  docker: DockerConfig;
  qualityTools: QualityToolId[];
  testing: TestingToolId;
  architecturePattern: ArchitecturePatternId;
  directories: ProjectDirectoryId[];
  database: DatabaseId;
  stateManagement: StateToolId;
  dataFetching: DataFetchingId;
  formManagement: FormToolId;
  schemaValidation: ValidationToolId;
  backendSecurity: boolean;
  pinoLogging: boolean;
  sentryMonitoring: boolean;
  deployTarget: DeployTargetId;
  maxFileLines: 250 | 300 | 350;
  appPurpose: string;
  coreModules: string;
}
