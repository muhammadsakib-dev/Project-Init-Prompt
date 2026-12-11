import type { ProjectSetupConfig, ProjectTemplateItem } from "@/types";
import { DEFAULT_SETUP_CONFIG } from "./defaults";

function makeConfig(
  overrides: Partial<ProjectSetupConfig>,
): ProjectSetupConfig {
  return {
    ...DEFAULT_SETUP_CONFIG,
    ...overrides,
    nextjs: { ...DEFAULT_SETUP_CONFIG.nextjs, ...overrides.nextjs },
    reactVite: { ...DEFAULT_SETUP_CONFIG.reactVite, ...overrides.reactVite },
    vueNuxt: { ...DEFAULT_SETUP_CONFIG.vueNuxt, ...overrides.vueNuxt },
    shadcn: { ...DEFAULT_SETUP_CONFIG.shadcn, ...overrides.shadcn },
    docker: { ...DEFAULT_SETUP_CONFIG.docker, ...overrides.docker },
  };
}

export const BUILTIN_TEMPLATES: ProjectTemplateItem[] = [
  {
    id: "nextjs-saas-starter",
    order: "01",
    name: "Next.js SaaS + Better Auth",
    category: "saas",
    recommended: true,
    summary:
      "Next.js App Router · shadcn Base UI · Drizzle · Better Auth · Stripe",
    description:
      "Production SaaS starter with PostgreSQL + Drizzle ORM, Better Auth JWT/RBAC, Stripe billing, and native Biome.",
    config: makeConfig({
      projectName: "my-saas-app",
      framework: "nextjs",
      backend: "native-fullstack",
      uiLibrary: "shadcn-ui",
      authEnabled: true,
      authProvider: "better-auth",
      authFeatures: [
        "email-password",
        "oauth-google-github",
        "jwt-session",
        "protected-routes",
        "rbac",
        "db-adapter",
      ],
      paymentsEnabled: true,
      paymentProviders: ["stripe"],
      database: "postgres-drizzle",
      docker: {
        enabled: true,
        generateDockerfile: true,
        generateCompose: true,
        environment: "both",
        multiStage: true,
        services: ["postgres"],
      },
    }),
  },
  {
    id: "nextjs-frontend-starter",
    order: "02",
    name: "Next.js Clean Frontend",
    category: "frontend",
    summary: "Next.js App Router · Tailwind v4 · shadcn/ui · Biome · Static",
    description:
      "Lean frontend-only Next.js setup for landing pages, docs, or personal tools with zero database overhead.",
    config: makeConfig({
      projectName: "my-next-site",
      framework: "nextjs",
      backend: "frontend-only",
      uiLibrary: "shadcn-ui",
      database: "none",
      stateManagement: "none",
      dataFetching: "native-fetch",
      formManagement: "none",
      directories: ["components", "lib", "types", "styles", "public"],
    }),
  },
  {
    id: "fullstack-express-commerce",
    order: "03",
    name: "Next.js + Express E-Commerce",
    category: "fullstack",
    summary:
      "Next.js · Express TS · MongoDB · Better Auth · SSLCommerz + Stripe",
    description:
      "Separate frontend/ and backend/ architecture with security middleware, MongoDB + Mongoose, and dual BD/global payment gateways.",
    config: makeConfig({
      projectName: "my-ecommerce-hub",
      framework: "nextjs",
      backend: "express-ts",
      uiLibrary: "shadcn-ui",
      authEnabled: true,
      authProvider: "better-auth",
      authFeatures: [
        "email-password",
        "jwt-session",
        "protected-routes",
        "rbac",
      ],
      paymentsEnabled: true,
      paymentProviders: ["sslcommerz", "stripe"],
      architecturePattern: "fullstack-split",
      database: "mongodb-mongoose",
      docker: {
        enabled: true,
        generateDockerfile: true,
        generateCompose: true,
        environment: "both",
        multiStage: true,
        services: ["mongodb", "redis"],
      },
      deployTarget: "docker-vps",
    }),
  },
  {
    id: "react-vite-dashboard",
    order: "04",
    name: "React (Vite) Analytics SPA",
    category: "frontend",
    summary: "React Vite SWC · shadcn Base UI · Zustand · TanStack Query",
    description:
      "Fast SPA starter with React Router, shadcn/ui, Zustand local state, React Hook Form + Zod, and Vitest.",
    config: makeConfig({
      projectName: "my-analytics-ui",
      framework: "react-vite",
      backend: "frontend-only",
      uiLibrary: "shadcn-ui",
      database: "none",
      testing: "vitest",
      qualityTools: ["husky", "lint-staged", "editorconfig", "typecheck"],
    }),
  },
  {
    id: "react-vite-express-api",
    order: "05",
    name: "React (Vite) + Express API",
    category: "backend-api",
    summary: "React Vite · Express TS · PostgreSQL Prisma · Better Auth",
    description:
      "Dedicated React SPA frontend paired with a strict TypeScript Express REST API, Prisma ORM, and Docker Postgres.",
    config: makeConfig({
      projectName: "my-vite-fullstack",
      framework: "react-vite",
      backend: "express-ts",
      uiLibrary: "shadcn-ui",
      authEnabled: true,
      authProvider: "better-auth",
      architecturePattern: "fullstack-split",
      database: "postgres-prisma",
      docker: {
        enabled: true,
        generateDockerfile: true,
        generateCompose: true,
        environment: "both",
        multiStage: true,
        services: ["postgres"],
      },
      deployTarget: "docker-vps",
    }),
  },
  {
    id: "nuxt-fullstack-app",
    order: "06",
    name: "Nuxt.js Full-Stack App",
    category: "fullstack",
    summary: "Nuxt · Nuxt UI · Pinia · Drizzle · ESLint + Prettier",
    description:
      "Modern Vue full-stack starter with Nitro API routes, Nuxt UI, Pinia store, and PostgreSQL + Drizzle.",
    config: makeConfig({
      projectName: "my-nuxt-app",
      framework: "nuxt",
      backend: "native-fullstack",
      linter: "eslint",
      uiLibrary: "nuxt-ui",
      stateManagement: "pinia",
      formManagement: "vee-validate",
      database: "postgres-drizzle",
      qualityTools: ["prettier", "editorconfig", "typecheck"],
    }),
  },
];

export const QUICK_PRESET_IDS = [
  "nextjs-saas-starter",
  "nextjs-frontend-starter",
  "fullstack-express-commerce",
  "react-vite-dashboard",
  "nuxt-fullstack-app",
] as const;
