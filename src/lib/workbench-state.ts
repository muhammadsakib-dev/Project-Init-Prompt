import {
  AUTH_OPTIONS,
  DATABASE_OPTIONS,
  PACKAGE_OPTIONS,
} from "@/data/customize-options";
import type { CustomBackendOption, CustomizeSelections } from "@/types";

export function ensureServerConfig(
  prev: CustomizeSelections,
  requireExpressOnly: boolean,
): CustomizeSelections {
  if (prev.backend === "express-ts") return prev;
  if (!requireExpressOnly && prev.backend === "nextjs-fullstack") return prev;
  return {
    ...prev,
    backend: "express-ts",
    fileStructure: "fullstack-split",
    packages: prev.packages.includes("backend-security")
      ? prev.packages
      : [...prev.packages, "backend-security"],
  };
}

export function transitionBackend(
  prev: CustomizeSelections,
  backend: CustomBackendOption,
): CustomizeSelections {
  if (backend === "none") {
    const backendPkgs = new Set(
      PACKAGE_OPTIONS.filter((p) => p.requiresBackend).map((p) => p.id),
    );
    const backendDbs = new Set(
      DATABASE_OPTIONS.filter((d) => d.requiresBackend).map((d) => d.value),
    );
    const backendAuths = new Set(
      AUTH_OPTIONS.filter((a) => a.requiresBackend).map((a) => a.value),
    );

    return {
      ...prev,
      backend: "none",
      fileStructure: "feature-based",
      database: backendDbs.has(prev.database) ? "none" : prev.database,
      auth: backendAuths.has(prev.auth) ? "none" : prev.auth,
      payments: [],
      packages: prev.packages.filter((id) => !backendPkgs.has(id)),
    };
  }

  if (backend === "nextjs-fullstack") {
    return {
      ...prev,
      backend: "nextjs-fullstack",
      fileStructure: "feature-based",
      packages: prev.packages.filter((id) => id !== "backend-security"),
    };
  }

  return ensureServerConfig(prev, true);
}

export function toggleArrayItem<T extends string>(items: T[], target: T): T[] {
  return items.includes(target)
    ? items.filter((item) => item !== target)
    : [...items, target];
}
