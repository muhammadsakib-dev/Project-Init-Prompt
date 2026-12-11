import type { BackendArchitectureId, FrameworkId } from "@/types";
import type {
  DatabaseId,
  DataFetchingId,
  DeployTargetId,
  FormToolId,
  SchemaValidationId,
  StateToolId,
} from "./additional-types";

export const DATABASE_OPTIONS: {
  id: DatabaseId;
  label: string;
  hint: string;
  requiresServer: boolean;
  recommended?: boolean;
}[] = [
  {
    id: "none",
    label: "No Database",
    hint: "Static content or client-side persistence",
    requiresServer: false,
  },
  {
    id: "postgres-drizzle",
    label: "PostgreSQL + Drizzle",
    hint: "Type-safe SQL schema & drizzle-kit migrations",
    requiresServer: true,
    recommended: true,
  },
  {
    id: "postgres-prisma",
    label: "PostgreSQL + Prisma",
    hint: "Prisma Client + schema.prisma workflows",
    requiresServer: true,
  },
  {
    id: "mongodb-mongoose",
    label: "MongoDB + Mongoose",
    hint: "Atlas document schemas & Mongoose ODM",
    requiresServer: true,
  },
  {
    id: "supabase-db",
    label: "Supabase Postgres",
    hint: "Managed Postgres + @supabase/supabase-js client",
    requiresServer: false,
  },
];

export const STATE_OPTIONS: {
  id: StateToolId;
  label: string;
  hint: string;
  ecosystems: ("react" | "vue")[];
}[] = [
  {
    id: "none",
    label: "Built-in / None",
    hint: "Use React state, context, or Nuxt useState",
    ecosystems: ["react", "vue"],
  },
  {
    id: "zustand",
    label: "Zustand",
    hint: "Minimalist React store with persist middleware",
    ecosystems: ["react"],
  },
  {
    id: "redux-toolkit",
    label: "Redux Toolkit",
    hint: "Structured slice & RTK Query store for large React apps",
    ecosystems: ["react"],
  },
  {
    id: "pinia",
    label: "Pinia",
    hint: "Official intuitive state store for Nuxt",
    ecosystems: ["vue"],
  },
];

export const DATA_FETCHING_OPTIONS: {
  id: DataFetchingId;
  label: string;
  hint: string;
  ecosystems: ("react" | "vue")[];
}[] = [
  {
    id: "native-fetch",
    label: "Framework Native",
    hint: "Server Components, fetch, or Nuxt useFetch",
    ecosystems: ["react", "vue"],
  },
  {
    id: "tanstack-query",
    label: "TanStack Query",
    hint: "Async server-state caching, retries & mutations",
    ecosystems: ["react", "vue"],
  },
  {
    id: "swr",
    label: "SWR",
    hint: "Lightweight React stale-while-revalidate hooks",
    ecosystems: ["react"],
  },
];

export const FORM_OPTIONS: {
  id: FormToolId;
  label: string;
  hint: string;
  ecosystems: ("react" | "vue")[];
}[] = [
  {
    id: "none",
    label: "Native Forms",
    hint: "Server Actions or standard form bindings",
    ecosystems: ["react", "vue"],
  },
  {
    id: "react-hook-form",
    label: "React Hook Form",
    hint: "Performant React forms + @hookform/resolvers",
    ecosystems: ["react"],
  },
  {
    id: "vee-validate",
    label: "VeeValidate",
    hint: "Schema-driven form validation for Nuxt",
    ecosystems: ["vue"],
  },
];

export const VALIDATION_OPTIONS: {
  id: SchemaValidationId;
  label: string;
  hint: string;
}[] = [
  { id: "zod", label: "Zod", hint: "TypeScript-first schema & env validation" },
  {
    id: "valibot",
    label: "Valibot",
    hint: "Tree-shakeable modular validation schemas",
  },
  { id: "none", label: "None", hint: "Manual TypeScript guards only" },
];

export const DEPLOY_TARGETS: {
  id: DeployTargetId;
  label: string;
  hint: string;
  frameworks?: FrameworkId[];
}[] = [
  {
    id: "vercel",
    label: "Vercel",
    hint: "Zero-config SSR, edge & static deploy",
  },
  {
    id: "docker-vps",
    label: "Docker / VPS",
    hint: "Self-hosted container deployment",
  },
  {
    id: "cloudflare",
    label: "Cloudflare",
    hint: "Pages / Workers edge deployment",
  },
  {
    id: "netlify",
    label: "Netlify",
    hint: "Managed static & serverless hosting",
  },
];

export function getCompatibleDatabases(backend: BackendArchitectureId) {
  if (backend === "frontend-only") {
    return DATABASE_OPTIONS.filter((db) => !db.requiresServer);
  }
  return DATABASE_OPTIONS;
}
