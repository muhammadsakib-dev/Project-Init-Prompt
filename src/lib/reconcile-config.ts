import {
  DATA_FETCHING_OPTIONS,
  DATABASE_OPTIONS,
  FORM_OPTIONS,
  getCompatibleAuthProviders,
  getCompatiblePatterns,
  getCompatibleUiLibraries,
  getFrameworkMeta,
  STATE_OPTIONS,
} from "@/registry";
import type {
  AuthFeatureId,
  FrameworkId,
  ProjectSetupConfig,
  QualityToolId,
  UiLibraryId,
} from "@/types";

export { detectCompatibilityIssues } from "./compatibility-issues";

export interface SetupConfigPatch {
  projectName?: string;
  packageManager?: ProjectSetupConfig["packageManager"];
  framework?: ProjectSetupConfig["framework"];
  language?: ProjectSetupConfig["language"];
  backend?: ProjectSetupConfig["backend"];
  tailwind?: boolean;
  linter?: ProjectSetupConfig["linter"];
  srcDir?: boolean;
  importAlias?: string;
  includeProjectAgentsMd?: boolean;
  nextjs?: Partial<ProjectSetupConfig["nextjs"]>;
  reactVite?: Partial<ProjectSetupConfig["reactVite"]>;
  vueNuxt?: Partial<ProjectSetupConfig["vueNuxt"]>;
  uiLibrary?: ProjectSetupConfig["uiLibrary"];
  shadcn?: Partial<ProjectSetupConfig["shadcn"]>;
  googleFont?: Partial<ProjectSetupConfig["googleFont"]>;
  authEnabled?: boolean;
  authProvider?: ProjectSetupConfig["authProvider"];
  authFeatures?: AuthFeatureId[];
  paymentsEnabled?: boolean;
  paymentProviders?: ProjectSetupConfig["paymentProviders"];
  docker?: Partial<ProjectSetupConfig["docker"]>;
  qualityTools?: QualityToolId[];
  testing?: ProjectSetupConfig["testing"];
  architecturePattern?: ProjectSetupConfig["architecturePattern"];
  directories?: ProjectSetupConfig["directories"];
  database?: ProjectSetupConfig["database"];
  stateManagement?: ProjectSetupConfig["stateManagement"];
  dataFetching?: ProjectSetupConfig["dataFetching"];
  formManagement?: ProjectSetupConfig["formManagement"];
  schemaValidation?: ProjectSetupConfig["schemaValidation"];
  backendSecurity?: boolean;
  pinoLogging?: boolean;
  sentryMonitoring?: boolean;
  deployTarget?: ProjectSetupConfig["deployTarget"];
  maxFileLines?: ProjectSetupConfig["maxFileLines"];
  appPurpose?: string;
  coreModules?: string;
}

export function sanitizeProjectName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return cleaned || "my-app";
}

function defaultGlobalCssPath(framework: FrameworkId, srcDir: boolean): string {
  if (framework === "nextjs") {
    return srcDir ? "src/app/globals.css" : "app/globals.css";
  }
  if (framework === "nuxt") return "assets/css/main.css";
  return "src/index.css";
}

function pickFallbackUi(
  framework: FrameworkId,
  tailwind: boolean,
  hadUi: boolean,
): UiLibraryId {
  if (!hadUi) return "none";
  const compatible = getCompatibleUiLibraries(framework, tailwind);
  const recommended = compatible.find((lib) =>
    lib.recommendedFor?.includes(framework),
  );
  if (recommended) return recommended.id;
  const firstReal = compatible.find((lib) => lib.id !== "none");
  return firstReal ? firstReal.id : "none";
}

export function reconcileSetupConfig(
  prev: ProjectSetupConfig,
  patch: SetupConfigPatch,
): { config: ProjectSetupConfig; changeSummary: string | null } {
  const next: ProjectSetupConfig = {
    ...prev,
    ...patch,
    nextjs: { ...prev.nextjs, ...patch.nextjs },
    reactVite: { ...prev.reactVite, ...patch.reactVite },
    vueNuxt: { ...prev.vueNuxt, ...patch.vueNuxt },
    shadcn: { ...prev.shadcn, ...patch.shadcn },
    googleFont: { ...prev.googleFont, ...patch.googleFont },
    docker: { ...prev.docker, ...patch.docker },
  };

  const notes: string[] = [];
  const fw = getFrameworkMeta(next.framework);

  if (next.backend === "native-fullstack" && !fw.supportsNativeFullstack) {
    next.backend = "frontend-only";
    notes.push(
      `Switched backend to Frontend-Only (${fw.label} has no native SSR API runtime)`,
    );
  }

  if (next.framework === "nextjs" && next.nextjs.router === "api") {
    if (next.tailwind) {
      next.tailwind = false;
      notes.push("Disabled Tailwind CSS for Next.js API-only mode");
    }
    if (next.uiLibrary !== "none") {
      next.uiLibrary = "none";
    }
    if (next.googleFont.enabled) {
      next.googleFont.enabled = false;
    }
    if (next.nextjs.cacheComponents) {
      next.nextjs.cacheComponents = false;
    }
  }

  if (next.framework === "nextjs" && next.nextjs.router !== "app") {
    next.nextjs.cacheComponents = false;
  }

  if (patch.framework !== undefined || patch.srcDir !== undefined) {
    next.shadcn.globalCssPath = defaultGlobalCssPath(
      next.framework,
      next.srcDir,
    );
  }
  if (patch.importAlias !== undefined) {
    next.shadcn.importAlias = next.importAlias;
  }

  if (next.linter === "biome" && next.qualityTools.includes("prettier")) {
    next.qualityTools = next.qualityTools.filter((t) => t !== "prettier");
    notes.push("Removed Prettier (Biome already handles formatting)");
  }

  const compatibleUis = getCompatibleUiLibraries(next.framework, next.tailwind);
  if (!compatibleUis.some((lib) => lib.id === next.uiLibrary)) {
    const fallbackUi = pickFallbackUi(
      next.framework,
      next.tailwind,
      prev.uiLibrary !== "none",
    );
    next.uiLibrary = fallbackUi;
    notes.push(
      fallbackUi === "none"
        ? "Cleared UI library because Tailwind CSS was disabled"
        : `Switched UI library to match ${fw.label}`,
    );
  }

  const compatAuth = getCompatibleAuthProviders(next.framework, next.backend);
  if (next.authEnabled) {
    if (
      next.authProvider === "none" ||
      !compatAuth.some((provider) => provider.id === next.authProvider)
    ) {
      const fallbackAuth = compatAuth[0];
      if (fallbackAuth) {
        const wasIncompatible =
          prev.authEnabled &&
          prev.authProvider !== "none" &&
          patch.authProvider === undefined;
        next.authProvider = fallbackAuth.id;
        if (wasIncompatible) {
          notes.push(`Adjusted Auth provider to ${fallbackAuth.label}`);
        }
      } else {
        next.authEnabled = false;
        next.authProvider = "none";
        notes.push("Disabled Auth (requires server routes or compatible SDK)");
      }
    }
  } else {
    next.authProvider = "none";
  }

  if (next.backend === "frontend-only") {
    if (next.paymentsEnabled) {
      next.paymentsEnabled = false;
      notes.push(
        "Disabled Payments (server endpoints required for secrets & webhooks)",
      );
    }
    const allowedDbs = new Set(
      DATABASE_OPTIONS.filter((db) => !db.requiresServer).map((db) => db.id),
    );
    if (!allowedDbs.has(next.database)) {
      next.database = "none";
      notes.push("Cleared server database for Frontend-Only mode");
    }
  }

  if (
    !prev.docker.enabled &&
    next.docker.enabled &&
    next.docker.services.length === 0
  ) {
    if (
      next.database === "postgres-drizzle" ||
      next.database === "postgres-prisma"
    ) {
      next.docker.services = ["postgres"];
    } else if (next.database === "mongodb-mongoose") {
      next.docker.services = ["mongodb"];
    }
  }

  const validPatterns = getCompatiblePatterns(next.backend);
  if (
    !validPatterns.some((pattern) => pattern.id === next.architecturePattern)
  ) {
    const fallbackPattern = validPatterns[0]?.id ?? "feature-based";
    next.architecturePattern = fallbackPattern;
    notes.push(`Adjusted folder pattern to ${fallbackPattern}`);
  }

  const validStates = STATE_OPTIONS.filter((opt) =>
    opt.ecosystems.includes(fw.ecosystem),
  );
  if (!validStates.some((opt) => opt.id === next.stateManagement)) {
    next.stateManagement = fw.ecosystem === "vue" ? "pinia" : "none";
  }

  const validFetching = DATA_FETCHING_OPTIONS.filter((opt) =>
    opt.ecosystems.includes(fw.ecosystem),
  );
  if (!validFetching.some((opt) => opt.id === next.dataFetching)) {
    next.dataFetching = "native-fetch";
  }

  const validForms = FORM_OPTIONS.filter((opt) =>
    opt.ecosystems.includes(fw.ecosystem),
  );
  if (!validForms.some((opt) => opt.id === next.formManagement)) {
    next.formManagement = fw.ecosystem === "vue" ? "vee-validate" : "none";
  }

  if (next.language === "js" && next.qualityTools.includes("typecheck")) {
    next.qualityTools = next.qualityTools.filter(
      (tool) => tool !== "typecheck",
    );
    notes.push("Removed strict Type Check (JavaScript mode active)");
  }

  return {
    config: next,
    changeSummary: notes.length > 0 ? notes.join(" · ") : null,
  };
}
