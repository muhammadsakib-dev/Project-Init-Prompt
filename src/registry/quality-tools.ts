import type { LinterId, ProjectDirectoryId } from "@/types";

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
    purpose: "Reusable client hooks",
    keyFiles: "useDebounce.ts, index.ts",
  },
  {
    id: "lib",
    label: "lib/",
    purpose: "Pure utilities, SDK clients, and helper functions",
    keyFiles: "utils.ts, db.ts, auth.ts",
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
    purpose: "Validated env config & database initialization",
    keyFiles: "env.ts, db.ts",
  },
  {
    id: "styles",
    label: "styles/",
    purpose: "Global CSS tokens, theme layers & font imports",
    keyFiles: "globals.css, tokens.css",
  },
  {
    id: "public",
    label: "public/",
    purpose: "Static images, icons, robots.txt & web manifests",
    keyFiles: "favicon.ico, logo.svg",
  },
];
