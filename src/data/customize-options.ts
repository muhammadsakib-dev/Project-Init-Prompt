import type {
  CustomAuthOption,
  CustomBackendOption,
  CustomDatabaseOption,
  CustomizePackageOption,
  CustomizeSelections,
  CustomPaymentGatewayId,
  CustomUiLibrary,
} from "@/types";

export const DEFAULT_CUSTOMIZE_SELECTIONS: CustomizeSelections = {
  projectName: "my-fullstack-app",
  backend: "express-ts",
  uiLibrary: "shadcn",
  database: "mongodb-mongoose",
  auth: "none",
  payments: [],
  fileStructure: "fullstack-split",
  maxFileLines: 300,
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
};

export const BACKEND_OPTIONS: {
  value: CustomBackendOption;
  label: string;
  hint: string;
}[] = [
  {
    value: "none",
    label: "No Backend (Frontend-Only)",
    hint: "Standalone Next.js App Router, TypeScript, Tailwind CSS, and Biome.",
  },
  {
    value: "express-ts",
    label: "Node.js + Express.js (Strict TS)",
    hint: "Separate frontend/ and backend/ directories with REST API, Mongoose, and Zod.",
  },
];

export const UI_LIBRARY_OPTIONS: {
  value: CustomUiLibrary;
  label: string;
  command: string;
}[] = [
  {
    value: "shadcn",
    label: "shadcn/ui",
    command: "pnpm dlx shadcn@latest init",
  },
  {
    value: "daisyui",
    label: "daisyUI",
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
    hint: "Static pages or browser LocalStorage persistence only.",
    requiresBackend: false,
  },
  {
    value: "mongodb-mongoose",
    label: "MongoDB (Atlas) + Mongoose",
    hint: "Schema-driven NoSQL database paired with the Express backend.",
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
    hint: "Public pages, anonymous forms, or open directories.",
    requiresBackend: false,
  },
  {
    value: "better-auth",
    label: "Better Auth + JWT",
    hint: "Session management, JWT plugin, and Admin/Customer RBAC.",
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
    hint: "Bangladesh cards, banks, and MFS with IPN verification (sslcommerz-lts).",
  },
  {
    value: "stripe",
    label: "Stripe",
    hint: "Global cards, subscriptions, and webhook verification (stripe).",
  },
];

export const PACKAGE_OPTIONS: CustomizePackageOption[] = [
  {
    id: "lucide",
    label: "Lucide Icons",
    description: "lucide-react icon library",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "motion",
    label: "Motion",
    description: "motion animation library",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "recharts",
    label: "Recharts",
    description: "recharts data visualization",
    group: "ui-extras",
    requiresBackend: false,
  },
  {
    id: "rhf-zod",
    label: "React Hook Form + Zod",
    description: "Forms and schema validation (@hookform/resolvers)",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "zustand",
    label: "Zustand",
    description: "zustand global and LocalStorage state",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "tanstack-query",
    label: "TanStack Query",
    description: "@tanstack/react-query async data fetching",
    group: "state-forms",
    requiresBackend: false,
  },
  {
    id: "cloudinary",
    label: "Cloudinary",
    description: "cloudinary media and image uploads",
    group: "backend-services",
    requiresBackend: true,
  },
  {
    id: "resend",
    label: "Resend",
    description: "resend transactional email and contact forms",
    group: "backend-services",
    requiresBackend: false,
  },
  {
    id: "backend-security",
    label: "Helmet + CORS + Rate Limit + Pino",
    description: "Express security middleware and structured logging",
    group: "backend-services",
    requiresBackend: true,
  },
];
