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

  if (config.dataFetching === "tanstack-query") {
    deps.push("@tanstack/react-query");
  } else if (config.dataFetching === "swr") {
    deps.push("swr");
  }

  if (config.formManagement === "react-hook-form") {
    deps.push("react-hook-form", "@hookform/resolvers");
  }

  if (config.schemaValidation === "zod") deps.push("zod");
  if (config.schemaValidation === "valibot") deps.push("valibot");

  if (!hasExpress && config.database === "mongodb-mongoose") {
    deps.push("mongoose");
  }

  if (!hasExpress && config.authEnabled) {
    deps.push("better-auth");
  }

  if (!hasExpress && config.paymentsEnabled) {
    if (config.paymentProviders.includes("stripe")) deps.push("stripe");
    if (config.paymentProviders.includes("sslcommerz")) {
      deps.push("sslcommerz-lts");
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

  if (config.framework !== "nextjs") {
    dev.push("tailwindcss", "@tailwindcss/vite");
    if (config.linter === "biome") dev.push("@biomejs/biome");
    if (config.linter === "eslint") dev.push("eslint");
  }

  if (config.uiLibrary === "daisyui") dev.push("daisyui@latest");

  return Array.from(new Set(dev));
}
