import { getCompatibleUiLibraries, getFrameworkMeta } from "@/registry";
import type { FrameworkId, ProjectSetupConfig, UiLibraryId } from "@/types";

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
  nextjs?: Partial<ProjectSetupConfig["nextjs"]>;
  reactVite?: Partial<ProjectSetupConfig["reactVite"]>;
  uiLibrary?: ProjectSetupConfig["uiLibrary"];
  shadcn?: Partial<ProjectSetupConfig["shadcn"]>;
  googleFont?: Partial<ProjectSetupConfig["googleFont"]>;
  authEnabled?: boolean;
  authProvider?: ProjectSetupConfig["authProvider"];
  paymentsEnabled?: boolean;
  paymentProviders?: ProjectSetupConfig["paymentProviders"];
  directories?: ProjectSetupConfig["directories"];
  database?: ProjectSetupConfig["database"];
  stateManagement?: ProjectSetupConfig["stateManagement"];
  dataFetching?: ProjectSetupConfig["dataFetching"];
  formManagement?: ProjectSetupConfig["formManagement"];
  schemaValidation?: ProjectSetupConfig["schemaValidation"];
  backendSecurity?: boolean;
  pinoLogging?: boolean;
  sentryMonitoring?: boolean;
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
    shadcn: { ...prev.shadcn, ...patch.shadcn },
    googleFont: { ...prev.googleFont, ...patch.googleFont },
  };

  const notes: string[] = [];
  const fw = getFrameworkMeta(next.framework);

  next.tailwind = true;

  if (next.framework === "nextjs") {
    next.linter = "biome";
    next.srcDir = true;
    next.importAlias = "@/*";
    next.nextjs.turbopack = true;
    next.nextjs.reactCompiler = true;
    next.nextjs.agentsMd = true;
    next.nextjs.agentFeedback = false;
    next.nextjs.empty = true;
    next.nextjs.disableGit = false;

    if (next.nextjs.router === "api") {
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

    if (next.nextjs.router !== "app") {
      next.nextjs.cacheComponents = false;
    }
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

  const compatibleUis = getCompatibleUiLibraries(next.framework, next.tailwind);
  if (!compatibleUis.some((lib) => lib.id === next.uiLibrary)) {
    const fallbackUi = pickFallbackUi(
      next.framework,
      next.tailwind,
      prev.uiLibrary !== "none",
    );
    next.uiLibrary = fallbackUi;
    notes.push(`Switched UI library to match ${fw.label}`);
  }

  next.authProvider = next.authEnabled ? "better-auth" : "none";

  if (!next.paymentsEnabled) {
    next.paymentProviders = [];
  } else if (next.paymentProviders.length === 0 && !prev.paymentsEnabled) {
    next.paymentProviders = ["stripe"];
  }

  return {
    config: next,
    changeSummary: notes.length > 0 ? notes.join(" · ") : null,
  };
}
