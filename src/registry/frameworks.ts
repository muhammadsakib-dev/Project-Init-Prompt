import type {
  BackendArchitectureId,
  FrameworkId,
  PackageManagerId,
} from "@/types";

export interface PackageManagerMeta {
  id: PackageManagerId;
  label: string;
  description: string;
  installCmd: string;
  execCmd: string;
  runCmd: string;
  lockfile: string;
  recommended?: boolean;
}

export const PACKAGE_MANAGERS: PackageManagerMeta[] = [
  {
    id: "pnpm",
    label: "pnpm",
    description: "Fast disk-efficient workspaces & strict dependency layout",
    installCmd: "pnpm add",
    execCmd: "pnpm dlx / pnpm exec",
    runCmd: "pnpm",
    lockfile: "pnpm-lock.yaml",
    recommended: true,
  },
  {
    id: "npm",
    label: "npm",
    description:
      "Built-in Node.js default package manager with zero extra setup",
    installCmd: "npm install",
    execCmd: "npx",
    runCmd: "npm run",
    lockfile: "package-lock.json",
  },
  {
    id: "yarn",
    label: "Yarn",
    description: "Classic & Berry workflows with workspace scripts",
    installCmd: "yarn add",
    execCmd: "yarn dlx",
    runCmd: "yarn",
    lockfile: "yarn.lock",
  },
  {
    id: "bun",
    label: "Bun",
    description: "Ultra-fast runtime, bundler, and package manager",
    installCmd: "bun add",
    execCmd: "bunx",
    runCmd: "bun",
    lockfile: "bun.lock",
  },
];

export interface FrameworkMeta {
  id: FrameworkId;
  label: string;
  tagline: string;
  ecosystem: "react" | "vue";
  supportsNativeFullstack: boolean;
  supportsJs: boolean;
  supportsTailwind: boolean;
  supportsSrcDir: boolean;
  recommended?: boolean;
  createSummary: string;
}

export const FRAMEWORKS: FrameworkMeta[] = [
  {
    id: "nextjs",
    label: "Next.js",
    tagline: "App Router, Server Components, Cache Components & Route Handlers",
    ecosystem: "react",
    supportsNativeFullstack: true,
    supportsJs: true,
    supportsTailwind: true,
    supportsSrcDir: true,
    recommended: true,
    createSummary: "create-next-app@latest",
  },
  {
    id: "react-vite",
    label: "React (Vite)",
    tagline: "Fast client-side SPA with Vite, SWC & TypeScript",
    ecosystem: "react",
    supportsNativeFullstack: false,
    supportsJs: true,
    supportsTailwind: true,
    supportsSrcDir: true,
    createSummary: "create-vite@latest",
  },
  {
    id: "nuxt",
    label: "Nuxt.js",
    tagline: "Full-stack Vue framework with Nitro server routes & auto-imports",
    ecosystem: "vue",
    supportsNativeFullstack: true,
    supportsJs: true,
    supportsTailwind: true,
    supportsSrcDir: true,
    createSummary: "nuxi@latest init",
  },
];

export const BACKEND_ARCHITECTURES: {
  id: BackendArchitectureId;
  label: string;
  description: string;
  recommended?: boolean;
}[] = [
  {
    id: "frontend-only",
    label: "Frontend-Only",
    description: "Static pages, SPAs, or client-side browser persistence only.",
  },
  {
    id: "native-fullstack",
    label: "Native Full-Stack",
    description:
      "Framework built-in API routes, server actions, and DB integration.",
    recommended: true,
  },
  {
    id: "express-ts",
    label: "Separate Express.js API",
    description:
      "Dedicated frontend/ and Express + strict TypeScript backend/ workspace.",
  },
];

export function getFrameworkMeta(id: FrameworkId): FrameworkMeta {
  return FRAMEWORKS.find((fw) => fw.id === id) ?? FRAMEWORKS[0];
}
