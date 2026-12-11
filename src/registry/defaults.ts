import type { ProjectSetupConfig, WizardStepId } from "@/types";

export interface WizardStepMeta {
  id: WizardStepId;
  order: string;
  title: string;
  shortTitle: string;
  description: string;
  optional?: boolean;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  {
    id: "foundation",
    order: "01",
    title: "Project Foundation",
    shortTitle: "Foundation",
    description:
      "Set your project slug, package manager, core framework, and backend architecture.",
  },
  {
    id: "framework-cli",
    order: "02",
    title: "Framework CLI Setup",
    shortTitle: "CLI Setup",
    description:
      "Configure all official scaffold prompts together (language, styling, linter, router, cache, and AGENTS.md).",
  },
  {
    id: "ui-data",
    order: "03",
    title: "UI & Data Stack",
    shortTitle: "UI & Data",
    description:
      "Pick a compatible UI system, database ORM, state store, data fetching, forms, and schema validation.",
  },
  {
    id: "features-ops",
    order: "04",
    title: "Features & Ops",
    shortTitle: "Features & Ops",
    description:
      "Enable authentication, payments, Docker containers, Git hooks, testing, and deployment target.",
    optional: true,
  },
  {
    id: "blueprint",
    order: "05",
    title: "Structure & Agent Brief",
    shortTitle: "Structure",
    description:
      "Define folder layout, AGENTS.md rules, file size limits, and optional app scope merged into your 1-click prompt.",
  },
];

export const DEFAULT_SETUP_CONFIG: ProjectSetupConfig = {
  projectName: "my-nextjs-app",
  packageManager: "pnpm",
  framework: "nextjs",
  language: "ts",
  backend: "native-fullstack",
  tailwind: true,
  linter: "biome",
  srcDir: true,
  importAlias: "@/*",
  includeProjectAgentsMd: true,
  nextjs: {
    router: "app",
    turbopack: true,
    cacheComponents: false,
    reactCompiler: false,
    agentsMd: true,
    agentFeedback: false,
    empty: false,
    disableGit: false,
  },
  reactVite: {
    router: "react-router",
    swc: true,
  },
  vueNuxt: {
    pinia: true,
  },
  uiLibrary: "shadcn-ui",
  shadcn: {
    base: "base",
    style: "nova",
    baseColor: "neutral",
    cssVariables: true,
    iconLibrary: "lucide",
    componentsDir: "@/components",
    utilsDir: "@/lib/utils",
    globalCssPath: "src/app/globals.css",
    importAlias: "@/*",
    starterPrimitives: ["button", "card", "input", "badge"],
  },
  googleFont: {
    enabled: false,
    sans: "inter",
    customSans: "",
    mono: "none",
  },
  authEnabled: false,
  authProvider: "better-auth",
  authFeatures: ["email-password", "jwt-session", "protected-routes"],
  paymentsEnabled: false,
  paymentProviders: [],
  docker: {
    enabled: false,
    generateDockerfile: true,
    generateCompose: true,
    environment: "both",
    multiStage: true,
    services: [],
  },
  qualityTools: ["editorconfig", "typecheck"],
  testing: "none",
  architecturePattern: "feature-based",
  directories: [
    "components",
    "features",
    "hooks",
    "lib",
    "types",
    "config",
    "styles",
    "public",
  ],
  database: "postgres-drizzle",
  stateManagement: "zustand",
  dataFetching: "tanstack-query",
  formManagement: "react-hook-form",
  schemaValidation: "zod",
  backendSecurity: true,
  pinoLogging: true,
  sentryMonitoring: false,
  deployTarget: "vercel",
  maxFileLines: 300,
  appPurpose: "",
  coreModules: "",
};
