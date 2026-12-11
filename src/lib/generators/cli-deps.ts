import type { ProjectSetupConfig } from "@/types";

export function collectClientRuntimeDeps(config: ProjectSetupConfig): string[] {
  const deps: string[] = [];
  const hasExpress = config.backend === "express-ts";

  if (config.framework === "react-vite") {
    if (config.reactVite.router === "react-router") deps.push("react-router");
    if (config.reactVite.router === "tanstack-router") {
      deps.push("@tanstack/react-router");
    }
  }

  if (config.uiLibrary === "heroui") {
    deps.push("@heroui/react", "framer-motion");
  }
  if (config.uiLibrary === "shadcn-ui") {
    deps.push(
      config.shadcn.iconLibrary === "tabler"
        ? "@tabler/icons-react"
        : "lucide-react",
    );
  }

  if (config.stateManagement === "zustand") deps.push("zustand");
  if (config.stateManagement === "redux-toolkit") {
    deps.push("@reduxjs/toolkit", "react-redux");
  }
  if (config.stateManagement === "pinia") deps.push("pinia");

  if (config.dataFetching === "tanstack-query") {
    deps.push(
      config.framework === "nuxt"
        ? "@tanstack/vue-query"
        : "@tanstack/react-query",
    );
  } else if (config.dataFetching === "swr") {
    deps.push("swr");
  }

  if (config.formManagement === "react-hook-form") {
    deps.push("react-hook-form", "@hookform/resolvers");
  } else if (config.formManagement === "vee-validate") {
    deps.push("vee-validate");
  }

  if (config.schemaValidation === "zod") deps.push("zod");
  if (config.schemaValidation === "valibot") deps.push("valibot");

  if (!hasExpress && config.backend === "native-fullstack") {
    if (config.database === "postgres-drizzle") deps.push("drizzle-orm", "pg");
    if (config.database === "postgres-prisma") deps.push("@prisma/client");
    if (config.database === "mongodb-mongoose") deps.push("mongoose");
  }
  if (config.database === "supabase-db") deps.push("@supabase/supabase-js");

  if (config.authEnabled) {
    if (config.authProvider === "better-auth" && !hasExpress) {
      deps.push("better-auth");
    }
    if (config.authProvider === "authjs" && !hasExpress) {
      deps.push(config.framework === "nextjs" ? "next-auth" : "@auth/core");
    }
    if (config.authProvider === "clerk") {
      const pkg =
        config.framework === "nextjs"
          ? "@clerk/nextjs"
          : config.framework === "nuxt"
            ? "@clerk/nuxt"
            : "@clerk/react";
      deps.push(pkg);
    }
    if (config.authProvider === "supabase") {
      deps.push("@supabase/supabase-js", "@supabase/ssr");
    }
  }

  if (config.paymentsEnabled && config.backend === "native-fullstack") {
    if (config.paymentProviders.includes("stripe")) deps.push("stripe");
    if (config.paymentProviders.includes("sslcommerz")) {
      deps.push("sslcommerz-lts");
    }
    if (config.paymentProviders.includes("lemon-squeezy")) {
      deps.push("@lemonsqueezy/lemonsqueezy.js");
    }
    if (config.paymentProviders.includes("paddle")) {
      deps.push("@paddle/paddle-node-sdk");
    }
  }

  if (config.sentryMonitoring) {
    deps.push(
      config.framework === "nextjs" ? "@sentry/nextjs" : "@sentry/browser",
    );
  }

  return Array.from(new Set(deps));
}

export function collectDevDeps(config: ProjectSetupConfig): string[] {
  const dev: string[] = [];

  if (config.tailwind && config.framework !== "nextjs") {
    dev.push("tailwindcss", "@tailwindcss/vite");
  }
  if (config.uiLibrary === "daisyui") dev.push("daisyui@latest");

  // Next.js create-next-app handles --biome and --eslint natively; only install for other frameworks
  if (config.framework !== "nextjs") {
    if (config.linter === "biome") dev.push("@biomejs/biome");
    if (config.linter === "eslint") dev.push("eslint");
  }

  if (config.qualityTools.includes("prettier")) dev.push("prettier");
  if (config.qualityTools.includes("husky")) dev.push("husky");
  if (config.qualityTools.includes("lint-staged")) dev.push("lint-staged");
  if (config.qualityTools.includes("commitlint")) {
    dev.push("@commitlint/cli", "@commitlint/config-conventional");
  }

  if (config.testing === "vitest" || config.testing === "both") {
    dev.push("vitest");
  }
  if (config.testing === "playwright" || config.testing === "both") {
    dev.push("@playwright/test");
  }

  if (config.backend === "native-fullstack") {
    if (config.database === "postgres-drizzle") {
      dev.push("drizzle-kit", "@types/pg");
    } else if (config.database === "postgres-prisma") {
      dev.push("prisma");
    }
  }

  return Array.from(new Set(dev));
}
