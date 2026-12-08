import type {
  CustomAuthOption,
  CustomBackendOption,
  CustomDatabaseOption,
  CustomDeployTarget,
  CustomizePackageOption,
  CustomizeSelections,
  CustomPackageManager,
  CustomPaymentGatewayId,
  CustomUiLibrary,
} from "@/types";

export const DEFAULT_CUSTOMIZE_SELECTIONS: CustomizeSelections = {
  projectName: "my-fullstack-app",
  packageManager: "pnpm",
  backend: "express-ts",
  uiLibrary: "shadcn",
  database: "mongodb-mongoose",
  auth: "none",
  payments: [],
  fileStructure: "fullstack-split",
  maxFileLines: 300,
  deployTarget: "vercel",
  cleanCodeRules: [
    "zero-dead-code",
    "strict-no-any",
    "library-priority",
    "no-auto-git-build",
  ],
  packages: [
    "lucide",
    "motion",
    "rhf-zod",
    "tanstack-query",
    "cloudinary",
    "backend-security",
  ],
  appPurpose: "",
  coreModules: "",
};

export const PACKAGE_MANAGER_OPTIONS: {
  value: CustomPackageManager;
  label: string;
}[] = [
  { value: "pnpm", label: "pnpm" },
  { value: "bun", label: "bun" },
];

export const BACKEND_OPTIONS: {
  value: CustomBackendOption;
  label: string;
  hint: string;
}[] = [
  {
    value: "none",
    label: "Frontend-Only",
    hint: "Next.js App Router only",
  },
  {
    value: "nextjs-fullstack",
    label: "Next.js Full-Stack",
    hint: "Route Handlers + Server Actions",
  },
  {
    value: "express-ts",
    label: "Next.js + Express",
    hint: "frontend/ + backend/ REST API",
  },
];

export const UI_LIBRARY_OPTIONS: {
  value: CustomUiLibrary;
  label: string;
  hint: string;
  command: string;
}[] = [
  {
    value: "shadcn",
    label: "shadcn/ui",
    hint: "Base UI + Tailwind kit",
    command: "pnpm dlx shadcn@latest init",
  },
  {
    value: "daisyui",
    label: "daisyUI",
    hint: "Tailwind plugin themes",
    command: "pnpm add -D daisyui@latest",
  },
];

export const DATABASE_OPTIONS: {
  value: CustomDatabaseOption;
  label: string;
  hint: string;
  requiresBackend: boolean;
}[] = [
  {
    value: "none",
    label: "No Database",
    hint: "Static or LocalStorage",
    requiresBackend: false,
  },
  {
    value: "mongodb-mongoose",
    label: "MongoDB + Mongoose",
    hint: "Atlas schema models",
    requiresBackend: true,
  },
  {
    value: "postgres-drizzle",
    label: "PostgreSQL + Drizzle",
    hint: "Type-safe SQL ORM",
    requiresBackend: true,
  },
  {
    value: "postgres-prisma",
    label: "PostgreSQL + Prisma",
    hint: "Schema & migrations",
    requiresBackend: true,
  },
];

export const AUTH_OPTIONS: {
  value: CustomAuthOption;
  label: string;
  hint: string;
  requiresBackend: boolean;
}[] = [
  {
    value: "none",
    label: "No Auth",
    hint: "Open public routes",
    requiresBackend: false,
  },
  {
    value: "better-auth",
    label: "Better Auth + JWT",
    hint: "Sessions & RBAC",
    requiresBackend: true,
  },
];

export const PAYMENT_OPTIONS: {
  value: CustomPaymentGatewayId;
  label: string;
  hint: string;
}[] = [
  {
    value: "sslcommerz",
    label: "SSLCommerz",
    hint: "BD cards & MFS",
  },
  {
    value: "stripe",
    label: "Stripe",
    hint: "Global cards & webhooks",
  },
];

export const DEPLOY_TARGET_OPTIONS: {
  value: CustomDeployTarget;
  label: string;
  hint: string;
}[] = [
  {
    value: "vercel",
    label: "Vercel / Cloud",
    hint: "Serverless / managed API",
  },
  {
    value: "docker-vps",
    label: "Docker / VPS",
    hint: "Containers & healthchecks",
  },
];

export const PACKAGE_OPTIONS: CustomizePackageOption[] = [
  {
    id: "lucide",
    label: "Lucide Icons",
    description: "Icons",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "motion",
    label: "Motion",
    description: "Animations",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "recharts",
    label: "Recharts",
    description: "Charts",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "rhf-zod",
    label: "Hook Form + Zod",
    description: "Form validation",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "zustand",
    label: "Zustand",
    description: "Client state",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "tanstack-query",
    label: "TanStack Query",
    description: "Async queries",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "cloudinary",
    label: "Cloudinary",
    description: "Media uploads",
    group: "backend-services",
    requiresBackend: true,
  },
  {
    id: "resend",
    label: "Resend",
    description: "Transactional email",
    group: "backend-services",
    requiresBackend: false,
  },
  {
    id: "backend-security",
    label: "Security & Pino",
    description: "Helmet · CORS · Limit",
    group: "backend-services",
    requiresBackend: true,
  },
];
