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
      "Set your project slug, core framework, package manager, and backend architecture.",
  },
  {
    id: "framework-cli",
    order: "02",
    title: "Framework CLI Setup",
    shortTitle: "CLI Setup",
    description:
      "Configure language, router, and framework options with your preferred defaults locked in.",
  },
  {
    id: "ui-data",
    order: "03",
    title: "UI & Data Stack",
    shortTitle: "UI & Data",
    description:
      "Pick UI components, fonts, MongoDB, and optional state, data fetching, forms, or validation.",
  },
  {
    id: "features-ops",
    order: "04",
    title: "Features & Ops",
    shortTitle: "Features",
    description:
      "Enable Better Auth, Stripe or SSLCommerz payments, and optional backend/monitoring add-ons.",
    optional: true,
  },
];

export const DEFAULT_SETUP_CONFIG: ProjectSetupConfig = {
  projectName: "my-nextjs-app",
  packageManager: "pnpm",
  framework: "nextjs",
  language: "ts",
  backend: "frontend-only",
  tailwind: true,
  linter: "biome",
  srcDir: true,
  importAlias: "@/*",
  nextjs: {
    router: "app",
    turbopack: true,
    cacheComponents: false,
    reactCompiler: true,
    agentsMd: true,
    agentFeedback: false,
    empty: true,
    disableGit: false,
  },
  reactVite: {
    router: "react-router",
    swc: true,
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
  authProvider: "none",
  paymentsEnabled: false,
  paymentProviders: [],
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
  database: "mongodb-mongoose",
  stateManagement: "none",
  dataFetching: "none",
  formManagement: "none",
  schemaValidation: "none",
  backendSecurity: true,
  pinoLogging: true,
  sentryMonitoring: false,
};
