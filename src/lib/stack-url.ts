import {
  reconcileSetupConfig,
  type SetupConfigPatch,
} from "@/lib/reconcile-config";
import {
  BUILTIN_TEMPLATES,
  DEFAULT_SETUP_CONFIG,
  SHADCN_PRIMITIVE_OPTIONS,
} from "@/registry";
import type { ProjectSetupConfig } from "@/types";
import {
  filterArray,
  pickBool,
  pickEnum,
  SET_AUTH,
  SET_AUTH_FEATURES,
  SET_BACKEND,
  SET_DB,
  SET_DEPLOY,
  SET_DIRS,
  SET_DOCKER_SVCS,
  SET_FETCH,
  SET_FORM,
  SET_FW,
  SET_GOOGLE_FONT,
  SET_GOOGLE_MONO_FONT,
  SET_LANG,
  SET_LINTER,
  SET_NEXT_ROUTER,
  SET_PATTERN,
  SET_PAYMENTS,
  SET_PM,
  SET_QUALITY,
  SET_SHADCN_BASE,
  SET_SHADCN_COLOR,
  SET_SHADCN_ICON,
  SET_SHADCN_STYLE,
  SET_STATE,
  SET_TESTING,
  SET_UI,
  SET_VALIDATION,
  stripControlChars,
} from "./stack-url-sets";

const SET_SHADCN_PRIMS = new Set(SHADCN_PRIMITIVE_OPTIONS);
const SET_VITE_ROUTER = new Set(["none", "react-router", "tanstack-router"]);

function asRecord(val: unknown): Record<string, unknown> | undefined {
  return val && typeof val === "object"
    ? (val as Record<string, unknown>)
    : undefined;
}

function toBase64Url(jsonText: string): string {
  const bytes = new TextEncoder().encode(jsonText);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string | null {
  try {
    const padded = encoded
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeStackSearchParams(config: ProjectSetupConfig): string {
  const params = new URLSearchParams();
  params.set("fw", config.framework);
  params.set("cfg", toBase64Url(JSON.stringify(config)));
  return params.toString();
}

export function parseStackFromSearch(
  search: string,
  fallback: ProjectSetupConfig = DEFAULT_SETUP_CONFIG,
): { config: ProjectSetupConfig; jumpToSummary: boolean } | null {
  const params = new URLSearchParams(search);
  const templateId = params.get("tpl");
  const jumpToSummary = params.get("view") === "summary";

  if (templateId) {
    const tpl = BUILTIN_TEMPLATES.find((item) => item.id === templateId);
    if (tpl) {
      return {
        config: reconcileSetupConfig(DEFAULT_SETUP_CONFIG, tpl.config).config,
        jumpToSummary,
      };
    }
  }

  const rawCfg = params.get("cfg");
  if (!rawCfg || rawCfg.length > 16000) return null;
  const json = fromBase64Url(rawCfg);
  if (!json) return null;

  try {
    const parsed = asRecord(JSON.parse(json));
    if (!parsed) return null;

    const nextRaw = asRecord(parsed.nextjs);
    const viteRaw = asRecord(parsed.reactVite);
    const nuxtRaw = asRecord(parsed.vueNuxt);
    const shadcnRaw = asRecord(parsed.shadcn);
    const googleFontRaw = asRecord(parsed.googleFont);
    const dockerRaw = asRecord(parsed.docker);

    const patch: SetupConfigPatch = {
      projectName:
        stripControlChars(parsed.projectName, 64) || fallback.projectName,
      packageManager: pickEnum(parsed.packageManager, SET_PM),
      framework: pickEnum(parsed.framework, SET_FW),
      language: pickEnum(parsed.language, SET_LANG),
      backend: pickEnum(parsed.backend, SET_BACKEND),
      tailwind: pickBool(parsed.tailwind),
      linter: pickEnum(parsed.linter, SET_LINTER),
      srcDir: pickBool(parsed.srcDir),
      importAlias: stripControlChars(parsed.importAlias, 16) || undefined,
      includeProjectAgentsMd: pickBool(parsed.includeProjectAgentsMd),
      nextjs: nextRaw
        ? {
            router: pickEnum(nextRaw.router, SET_NEXT_ROUTER),
            turbopack: pickBool(nextRaw.turbopack),
            cacheComponents: pickBool(nextRaw.cacheComponents),
            reactCompiler: pickBool(nextRaw.reactCompiler),
            agentsMd: pickBool(nextRaw.agentsMd),
            agentFeedback: pickBool(nextRaw.agentFeedback),
            empty: pickBool(nextRaw.empty),
            disableGit: pickBool(nextRaw.disableGit),
          }
        : undefined,
      reactVite: viteRaw
        ? {
            router: pickEnum(
              viteRaw.router,
              SET_VITE_ROUTER as Set<
                "none" | "react-router" | "tanstack-router"
              >,
            ),
            swc: pickBool(viteRaw.swc),
          }
        : undefined,
      vueNuxt: nuxtRaw ? { pinia: pickBool(nuxtRaw.pinia) } : undefined,
      uiLibrary: pickEnum(parsed.uiLibrary, SET_UI),
      shadcn: shadcnRaw
        ? {
            base: pickEnum(shadcnRaw.base, SET_SHADCN_BASE),
            style: pickEnum(shadcnRaw.style, SET_SHADCN_STYLE),
            baseColor: pickEnum(shadcnRaw.baseColor, SET_SHADCN_COLOR),
            cssVariables: pickBool(shadcnRaw.cssVariables),
            iconLibrary: pickEnum(shadcnRaw.iconLibrary, SET_SHADCN_ICON),
            componentsDir:
              stripControlChars(shadcnRaw.componentsDir, 40) || undefined,
            utilsDir: stripControlChars(shadcnRaw.utilsDir, 40) || undefined,
            globalCssPath:
              stripControlChars(shadcnRaw.globalCssPath, 60) || undefined,
            importAlias:
              stripControlChars(shadcnRaw.importAlias, 16) || undefined,
            starterPrimitives: filterArray(
              shadcnRaw.starterPrimitives,
              SET_SHADCN_PRIMS,
            ),
          }
        : undefined,
      googleFont: googleFontRaw
        ? {
            enabled: pickBool(googleFontRaw.enabled),
            sans: pickEnum(googleFontRaw.sans, SET_GOOGLE_FONT),
            customSans: stripControlChars(googleFontRaw.customSans, 60),
            mono: pickEnum(googleFontRaw.mono, SET_GOOGLE_MONO_FONT),
          }
        : undefined,
      authEnabled: pickBool(parsed.authEnabled),
      authProvider: pickEnum(parsed.authProvider, SET_AUTH),
      authFeatures: filterArray(parsed.authFeatures, SET_AUTH_FEATURES),
      paymentsEnabled: pickBool(parsed.paymentsEnabled),
      paymentProviders: filterArray(parsed.paymentProviders, SET_PAYMENTS),
      docker: dockerRaw
        ? {
            enabled: Boolean(dockerRaw.enabled),
            generateDockerfile:
              pickBool(dockerRaw.generateDockerfile) ??
              fallback.docker.generateDockerfile,
            generateCompose:
              pickBool(dockerRaw.generateCompose) ??
              fallback.docker.generateCompose,
            environment:
              dockerRaw.environment === "development" ||
              dockerRaw.environment === "production" ||
              dockerRaw.environment === "both"
                ? dockerRaw.environment
                : fallback.docker.environment,
            multiStage:
              pickBool(dockerRaw.multiStage) ?? fallback.docker.multiStage,
            services:
              filterArray(dockerRaw.services, SET_DOCKER_SVCS) ??
              fallback.docker.services,
          }
        : undefined,
      qualityTools: filterArray(parsed.qualityTools, SET_QUALITY),
      testing: pickEnum(parsed.testing, SET_TESTING),
      architecturePattern: pickEnum(parsed.architecturePattern, SET_PATTERN),
      directories: filterArray(parsed.directories, SET_DIRS),
      database: pickEnum(parsed.database, SET_DB),
      stateManagement: pickEnum(parsed.stateManagement, SET_STATE),
      dataFetching: pickEnum(parsed.dataFetching, SET_FETCH),
      formManagement: pickEnum(parsed.formManagement, SET_FORM),
      schemaValidation: pickEnum(parsed.schemaValidation, SET_VALIDATION),
      backendSecurity: pickBool(parsed.backendSecurity),
      pinoLogging: pickBool(parsed.pinoLogging),
      sentryMonitoring: pickBool(parsed.sentryMonitoring),
      deployTarget: pickEnum(parsed.deployTarget, SET_DEPLOY),
      maxFileLines:
        parsed.maxFileLines === 250 ||
        parsed.maxFileLines === 300 ||
        parsed.maxFileLines === 350
          ? parsed.maxFileLines
          : undefined,
      appPurpose: stripControlChars(parsed.appPurpose, 280),
      coreModules: stripControlChars(parsed.coreModules, 360),
    };

    return {
      config: reconcileSetupConfig(fallback, patch).config,
      jumpToSummary,
    };
  } catch {
    return null;
  }
}
