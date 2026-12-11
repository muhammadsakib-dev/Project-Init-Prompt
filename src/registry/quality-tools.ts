import type {
  ArchitecturePatternId,
  BackendArchitectureId,
  DockerServiceId,
  LinterId,
  ProjectDirectoryId,
  QualityToolId,
  TestingToolId,
} from "@/types";

export const LINTER_OPTIONS: {
  id: LinterId;
  label: string;
  hint: string;
  recommended?: boolean;
}[] = [
  {
    id: "biome",
    label: "Biome",
    hint: "Fast all-in-one Rust linter + formatter (native --biome)",
    recommended: true,
  },
  {
    id: "eslint",
    label: "ESLint",
    hint: "Traditional JS/TS linter with framework rules (--eslint)",
  },
  {
    id: "none",
    label: "None",
    hint: "Skip linter configuration (--no-linter)",
  },
];

export const DOCKER_SERVICES: {
  id: DockerServiceId;
  label: string;
  image: string;
  port: string;
  hint: string;
}[] = [
  {
    id: "postgres",
    label: "PostgreSQL 17",
    image: "postgres:17-alpine",
    port: "5432",
    hint: "Relational SQL database container",
  },
  {
    id: "mongodb",
    label: "MongoDB 8",
    image: "mongo:8",
    port: "27017",
    hint: "Document database container",
  },
  {
    id: "redis",
    label: "Redis 7",
    image: "redis:7-alpine",
    port: "6379",
    hint: "In-memory cache & rate-limit store",
  },
];

export const QUALITY_TOOLS: {
  id: QualityToolId;
  label: string;
  hint: string;
  recommended?: boolean;
}[] = [
  {
    id: "prettier",
    label: "Prettier",
    hint: "Opinionated formatter (best paired with ESLint)",
  },
  {
    id: "husky",
    label: "Husky",
    hint: "Git hook runner (.husky/pre-commit & commit-msg)",
  },
  {
    id: "lint-staged",
    label: "lint-staged",
    hint: "Run linters only on staged Git files",
  },
  {
    id: "commitlint",
    label: "Commitlint",
    hint: "Enforce Conventional Commits via commit-msg hook",
  },
  {
    id: "editorconfig",
    label: "EditorConfig",
    hint: "Consistent indentation & line endings across IDEs",
    recommended: true,
  },
  {
    id: "typecheck",
    label: "Strict Type Check",
    hint: "Enforce strict TypeScript tsc --noEmit script",
    recommended: true,
  },
];

export const TESTING_OPTIONS: {
  id: TestingToolId;
  label: string;
  hint: string;
}[] = [
  { id: "none", label: "No Testing Setup", hint: "Skip test runner setup" },
  {
    id: "vitest",
    label: "Vitest",
    hint: "Fast Vite-native unit & component tests",
  },
  {
    id: "playwright",
    label: "Playwright",
    hint: "End-to-end browser testing across engines",
  },
  { id: "both", label: "Vitest + Playwright", hint: "Unit + E2E test suite" },
];

export const ARCHITECTURE_PATTERNS: {
  id: ArchitecturePatternId;
  label: string;
  hint: string;
  requiresExpress?: boolean;
  recommended?: boolean;
}[] = [
  {
    id: "feature-based",
    label: "Feature-Based",
    hint: "Colocate pages, client UI, hooks & sub-components per feature",
    recommended: true,
  },
  {
    id: "standard",
    label: "Standard Framework",
    hint: "Official framework starter conventions with clean separation",
  },
  {
    id: "component-based",
    label: "Component-Based",
    hint: "UI atomic components grouped by shared layout & primitives",
  },
  {
    id: "modular",
    label: "Modular Architecture",
    hint: "Self-contained feature modules with explicit barrel exports",
  },
  {
    id: "domain-driven",
    label: "Domain-Driven",
    hint: "Entities, domain services, repositories & application use-cases",
  },
  {
    id: "clean",
    label: "Clean Architecture",
    hint: "Strict inward dependency layers: domain, application, infra",
  },
  {
    id: "fullstack-split",
    label: "Full-Stack Split",
    hint: "Dedicated frontend/ app + Express backend/ API workspace",
    requiresExpress: true,
  },
];

export const PROJECT_DIRECTORIES: {
  id: ProjectDirectoryId;
  label: string;
  purpose: string;
  keyFiles: string;
}[] = [
  {
    id: "components",
    label: "components/",
    purpose: "Shared UI primitives and layout shells",
    keyFiles: "HeaderBar.tsx, index.ts",
  },
  {
    id: "features",
    label: "features/",
    purpose: "Domain modules with UI, hooks, and local components",
    keyFiles: "FeatureClient.tsx, components/index.ts",
  },
  {
    id: "hooks",
    label: "hooks/",
    purpose: "Reusable client hooks or framework composables",
    keyFiles: "useDebounce.ts, index.ts",
  },
  {
    id: "lib",
    label: "lib/",
    purpose: "Pure utilities, SDK clients, and helper functions",
    keyFiles: "utils.ts, env.ts",
  },
  {
    id: "services",
    label: "services/",
    purpose: "API fetchers, business logic, and repository adapters",
    keyFiles: "apiClient.ts, index.ts",
  },
  {
    id: "types",
    label: "types/",
    purpose: "Centralized strict TypeScript domain types",
    keyFiles: "index.ts, domain.ts",
  },
  {
    id: "constants",
    label: "constants/",
    purpose: "Static app configuration and route/enum maps",
    keyFiles: "routes.ts, limits.ts",
  },
  {
    id: "config",
    label: "config/",
    purpose: "Zod-validated env config & database initialization",
    keyFiles: "env.ts, db.ts",
  },
  {
    id: "styles",
    label: "styles/",
    purpose: "Global CSS tokens, theme layers & font imports",
    keyFiles: "globals.css, tokens.css",
  },
  {
    id: "tests",
    label: "tests/",
    purpose: "Unit, integration, and end-to-end test specs",
    keyFiles: "smoke.spec.ts, setup.ts",
  },
  {
    id: "public",
    label: "public/",
    purpose: "Static images, icons, robots.txt & web manifests",
    keyFiles: "favicon.ico, logo.svg",
  },
];

export function getCompatiblePatterns(backend: BackendArchitectureId) {
  if (backend === "express-ts") {
    return ARCHITECTURE_PATTERNS.filter((p) => p.id === "fullstack-split");
  }
  return ARCHITECTURE_PATTERNS.filter((p) => !p.requiresExpress);
}
