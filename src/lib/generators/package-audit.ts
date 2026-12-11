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
    nextjs: ["next", "Next.js React framework"],
    "react-vite": ["vite", "Vite frontend build tool"],
  };
  const [corePkg, coreRole] = fwPkg[config.framework];
  add(corePkg, coreRole, "frontend");
  add("tailwindcss", "Tailwind CSS utility styling engine", "dev");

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
  } else if (config.uiLibrary === "daisyui") {
    add("daisyui", "Tailwind CSS semantic component themes", "dev");
  }

  const serverScope = config.backend === "express-ts" ? "backend" : "frontend";
  if (config.database === "mongodb-mongoose") {
    add("mongoose", "MongoDB object modeling ODM", serverScope);
  }

  if (config.authEnabled) {
    add(
      "better-auth",
      "TypeScript auth, OAuth & session framework",
      serverScope,
    );
  }

  if (config.paymentsEnabled) {
    if (config.paymentProviders.includes("stripe")) {
      add("stripe", "Stripe Checkout & webhook SDK", serverScope);
    }
    if (config.paymentProviders.includes("sslcommerz")) {
      add(
        "sslcommerz-lts",
        "SSLCommerz payment gateway & IPN SDK",
        serverScope,
      );
    }
  }

  if (config.stateManagement === "zustand") {
    add("zustand", "Lightweight client store", "frontend");
  }
  if (config.stateManagement === "redux-toolkit") {
    add("@reduxjs/toolkit", "Redux Toolkit state store", "frontend");
  }

  if (config.dataFetching === "tanstack-query") {
    add("@tanstack/react-query", "Async server-state caching", "frontend");
  }
  if (config.dataFetching === "swr") {
    add("swr", "React data fetching hooks", "frontend");
  }

  if (config.formManagement === "react-hook-form") {
    add("react-hook-form", "Performant form state & validation", "frontend");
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

  return list;
}
