import type { PackageRegistryMeta, ProjectSetupConfig } from "@/types";

function npmMeta(
  name: string,
  role: string,
  scope: PackageRegistryMeta["scope"],
): PackageRegistryMeta {
  return {
    name,
    role,
    scope,
    npmUrl: `https://www.npmjs.com/package/${name}`,
  };
}

export function buildVerifiedPackages(
  config: ProjectSetupConfig,
): PackageRegistryMeta[] {
  const list: PackageRegistryMeta[] = [];
  const add = (
    name: string,
    role: string,
    scope: PackageRegistryMeta["scope"],
  ) => {
    if (!list.some((item) => item.name === name && item.scope === scope)) {
      list.push(npmMeta(name, role, scope));
    }
  };

  const fwPkg: Record<ProjectSetupConfig["framework"], [string, string]> = {
    nextjs: ["next", "Next.js React full-stack framework"],
    "react-vite": ["vite", "Vite frontend build tool"],
    nuxt: ["nuxt", "Nuxt full-stack Vue framework"],
  };
  const [corePkg, coreRole] = fwPkg[config.framework];
  add(corePkg, coreRole, "frontend");

  if (config.tailwind) {
    add("tailwindcss", "Tailwind CSS utility styling engine", "dev");
  }

  if (config.uiLibrary === "shadcn-ui") {
    add("shadcn", "shadcn/ui CLI & component registry", "dev");
    add(
      config.shadcn.base === "base" ? "@base-ui/react" : "radix-ui",
      "Accessible headless UI primitives",
      "frontend",
    );
    add(
      config.shadcn.iconLibrary === "tabler"
        ? "@tabler/icons-react"
        : "lucide-react",
      "Crisp SVG icon set",
      "frontend",
    );
  } else if (config.uiLibrary === "heroui") {
    add(
      "@heroui/react",
      "HeroUI Tailwind v4 React component suite",
      "frontend",
    );
  } else if (config.uiLibrary === "nuxt-ui") {
    add("@nuxt/ui", "Official Nuxt UI component module", "frontend");
  } else if (config.uiLibrary === "shadcn-vue") {
    add("shadcn-vue", "Vue port of shadcn/ui primitives", "dev");
  } else if (config.uiLibrary === "daisyui") {
    add("daisyui", "Tailwind CSS semantic component themes", "dev");
  }

  if (config.framework === "nuxt" && config.googleFont.enabled) {
    add(
      "@nuxt/fonts",
      "Official Nuxt Google Fonts optimization module",
      "frontend",
    );
  }

  const dbScope = config.backend === "express-ts" ? "backend" : "frontend";
  if (config.database === "postgres-drizzle") {
    add("drizzle-orm", "Type-safe SQL query builder & schema ORM", dbScope);
    add("drizzle-kit", "Drizzle schema push & migration CLI", "dev");
    add("pg", "PostgreSQL client driver", dbScope);
  } else if (config.database === "postgres-prisma") {
    add("@prisma/client", "Auto-generated Prisma ORM client", dbScope);
    add("prisma", "Prisma CLI & migration engine", "dev");
  } else if (config.database === "mongodb-mongoose") {
    add("mongoose", "MongoDB object modeling ODM", dbScope);
  } else if (config.database === "supabase-db") {
    add(
      "@supabase/supabase-js",
      "Supabase Postgres & Auth JS client",
      "frontend",
    );
  }

  if (config.authEnabled) {
    if (config.authProvider === "better-auth") {
      add("better-auth", "TypeScript auth, OAuth & session framework", dbScope);
    } else if (config.authProvider === "authjs") {
      add(
        config.framework === "nextjs" ? "next-auth" : "@auth/core",
        "Auth.js authentication adapters & sessions",
        dbScope,
      );
    } else if (config.authProvider === "clerk") {
      add(
        config.framework === "nextjs"
          ? "@clerk/nextjs"
          : config.framework === "nuxt"
            ? "@clerk/nuxt"
            : "@clerk/react",
        "Clerk managed user auth & middleware",
        "shared",
      );
    } else if (config.authProvider === "supabase") {
      add("@supabase/ssr", "Supabase cookie SSR auth helpers", "frontend");
    }
  }

  if (config.paymentsEnabled && config.backend !== "frontend-only") {
    if (config.paymentProviders.includes("stripe")) {
      add("stripe", "Stripe Checkout & webhook SDK", dbScope);
    }
    if (config.paymentProviders.includes("sslcommerz")) {
      add("sslcommerz-lts", "SSLCommerz payment gateway & IPN SDK", dbScope);
    }
    if (config.paymentProviders.includes("lemon-squeezy")) {
      add(
        "@lemonsqueezy/lemonsqueezy.js",
        "Lemon Squeezy merchant SDK",
        dbScope,
      );
    }
    if (config.paymentProviders.includes("paddle")) {
      add("@paddle/paddle-node-sdk", "Paddle Billing server SDK", dbScope);
    }
  }

  if (config.stateManagement === "zustand") {
    add("zustand", "Lightweight client store", "frontend");
  }
  if (config.stateManagement === "redux-toolkit") {
    add("@reduxjs/toolkit", "Redux Toolkit state store", "frontend");
  }
  if (config.stateManagement === "pinia") {
    add("pinia", "Nuxt state management", "frontend");
  }

  if (config.schemaValidation === "zod") {
    add("zod", "TypeScript runtime schema validation", "shared");
  }
  if (config.schemaValidation === "valibot") {
    add("valibot", "Modular schema validation", "shared");
  }

  if (config.backend === "express-ts") {
    add("express", "Node.js HTTP REST framework", "backend");
    add("cors", "Express CORS origin guard", "backend");
    if (config.backendSecurity) {
      add("helmet", "Express HTTP security headers", "backend");
      add("express-rate-limit", "API abuse rate limiter", "backend");
    }
    if (config.pinoLogging) {
      add("pino", "Structured JSON server logger", "backend");
    }
  }

  if (config.linter === "biome") {
    add("@biomejs/biome", "Fast formatter & linter", "dev");
  }
  if (config.linter === "eslint") {
    add("eslint", "Pluggable code linter", "dev");
  }
  if (config.qualityTools.includes("prettier")) {
    add("prettier", "Code formatter", "dev");
  }
  if (config.qualityTools.includes("husky")) {
    add("husky", "Git hook manager", "dev");
  }
  if (config.qualityTools.includes("commitlint")) {
    add("@commitlint/cli", "Conventional commit linter", "dev");
  }
  if (config.testing === "vitest" || config.testing === "both") {
    add("vitest", "Unit & component test runner", "dev");
  }
  if (config.testing === "playwright" || config.testing === "both") {
    add("@playwright/test", "End-to-end browser test suite", "dev");
  }

  return list;
}
