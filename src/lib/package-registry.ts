import type { CustomizeSelections, PackageRegistryMeta } from "@/types";

interface PackageCatalogEntry {
  role: string;
  scope: "frontend" | "backend" | "shared";
}

const PACKAGE_CATALOG: Record<string, PackageCatalogEntry> = {
  "lucide-react": { role: "SVG icon library", scope: "frontend" },
  motion: { role: "Declarative animations", scope: "frontend" },
  recharts: { role: "Composable charts", scope: "frontend" },
  zustand: { role: "Lightweight client state", scope: "frontend" },
  "react-hook-form": { role: "Performant form state", scope: "frontend" },
  zod: { role: "Schema validation", scope: "shared" },
  "@hookform/resolvers": { role: "Zod resolver for RHF", scope: "frontend" },
  "@tanstack/react-query": { role: "Async query & caching", scope: "frontend" },
  "better-auth": { role: "Authentication & JWT", scope: "shared" },
  daisyui: { role: "Tailwind CSS v5 UI plugin", scope: "frontend" },
  express: { role: "Node.js REST framework", scope: "backend" },
  cors: { role: "CORS middleware", scope: "backend" },
  helmet: { role: "HTTP security headers", scope: "backend" },
  "express-rate-limit": { role: "API rate limiter", scope: "backend" },
  mongoose: { role: "MongoDB ODM", scope: "shared" },
  "drizzle-orm": { role: "Type-safe SQL ORM", scope: "shared" },
  postgres: { role: "PostgreSQL client driver", scope: "shared" },
  "drizzle-kit": { role: "Drizzle schema migrations", scope: "shared" },
  "@prisma/client": { role: "Prisma ORM client", scope: "shared" },
  prisma: { role: "Prisma CLI & migrations", scope: "shared" },
  pino: { role: "Structured JSON logger", scope: "backend" },
  "pino-pretty": { role: "Pretty dev logs", scope: "backend" },
  cloudinary: { role: "Media & image SDK", scope: "shared" },
  resend: { role: "Transactional email SDK", scope: "shared" },
  "sslcommerz-lts": { role: "Bangladesh payment gateway", scope: "shared" },
  stripe: { role: "Global payments & webhooks", scope: "shared" },
  typescript: { role: "Strict type checker", scope: "shared" },
  tsx: { role: "TypeScript dev runner", scope: "backend" },
  "@types/node": { role: "Node.js type definitions", scope: "backend" },
  "@types/express": { role: "Express type definitions", scope: "backend" },
  "@types/cors": { role: "CORS type definitions", scope: "backend" },
  "@biomejs/biome": { role: "Linter & formatter", scope: "shared" },
};

function toMeta(
  name: string,
  scopeOverride?: PackageRegistryMeta["scope"],
): PackageRegistryMeta {
  const entry = PACKAGE_CATALOG[name] ?? {
    role: "Project dependency",
    scope: "shared",
  };
  return {
    name,
    role: entry.role,
    scope: scopeOverride ?? entry.scope,
    npmUrl: `https://www.npmjs.com/package/${name}`,
  };
}

export function buildVerifiedPackages(
  selections: CustomizeSelections,
): PackageRegistryMeta[] {
  const seen = new Map<string, PackageRegistryMeta>();
  const add = (name: string, scope?: PackageRegistryMeta["scope"]) => {
    if (!seen.has(name)) {
      seen.set(name, toMeta(name, scope));
    }
  };

  const pkgSet = new Set(selections.packages);
  const isSplitExpress = selections.backend === "express-ts";
  const isNextFullStack = selections.backend === "nextjs-fullstack";
  const hasServerCode = isSplitExpress || isNextFullStack;

  if (pkgSet.has("lucide")) add("lucide-react", "frontend");
  if (pkgSet.has("motion")) add("motion", "frontend");
  if (pkgSet.has("recharts")) add("recharts", "frontend");
  if (pkgSet.has("zustand")) add("zustand", "frontend");
  if (pkgSet.has("rhf-zod")) {
    add("react-hook-form", "frontend");
    add("zod", hasServerCode ? "shared" : "frontend");
    add("@hookform/resolvers", "frontend");
  }
  if (pkgSet.has("tanstack-query")) add("@tanstack/react-query", "frontend");
  if (selections.uiLibrary === "daisyui") add("daisyui", "frontend");

  if (selections.auth === "better-auth") {
    add("better-auth", isSplitExpress ? "shared" : "frontend");
  }

  if (selections.database === "mongodb-mongoose") {
    add("mongoose", isSplitExpress ? "backend" : "frontend");
  } else if (selections.database === "postgres-drizzle") {
    add("drizzle-orm", isSplitExpress ? "backend" : "frontend");
    add("postgres", isSplitExpress ? "backend" : "frontend");
    add("drizzle-kit", isSplitExpress ? "backend" : "frontend");
  } else if (selections.database === "postgres-prisma") {
    add("@prisma/client", isSplitExpress ? "backend" : "frontend");
    add("prisma", isSplitExpress ? "backend" : "frontend");
  }

  if (pkgSet.has("resend")) {
    add("resend", isSplitExpress ? "backend" : "frontend");
  }
  if (pkgSet.has("cloudinary")) {
    add("cloudinary", isSplitExpress ? "backend" : "frontend");
  }
  if (selections.payments.includes("sslcommerz")) {
    add("sslcommerz-lts", isSplitExpress ? "backend" : "frontend");
  }
  if (selections.payments.includes("stripe")) {
    add("stripe", isSplitExpress ? "backend" : "frontend");
  }

  if (isSplitExpress) {
    add("express", "backend");
    add("zod", "shared");
    if (pkgSet.has("backend-security")) {
      add("cors", "backend");
      add("helmet", "backend");
      add("express-rate-limit", "backend");
      add("pino", "backend");
      add("pino-pretty", "backend");
      add("@types/cors", "backend");
    }
    add("typescript", "backend");
    add("tsx", "backend");
    add("@types/node", "backend");
    add("@types/express", "backend");
    add("@biomejs/biome", "shared");
  }

  return Array.from(seen.values());
}
