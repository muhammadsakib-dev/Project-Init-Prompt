import type {
  AuthProviderId,
  BackendArchitectureId,
  CodeLanguageId,
  DatabaseId,
  DataFetchingId,
  FormToolId,
  FrameworkId,
  GoogleFontId,
  GoogleMonoFontId,
  LinterId,
  NextRouterMode,
  PackageManagerId,
  PaymentProviderId,
  ProjectDirectoryId,
  ShadcnBaseColorId,
  ShadcnBaseId,
  ShadcnIconLibraryId,
  ShadcnStyleId,
  StateToolId,
  UiLibraryId,
  ValidationToolId,
} from "@/types";

export const SET_PM = new Set<PackageManagerId>(["npm", "pnpm", "yarn", "bun"]);
export const SET_FW = new Set<FrameworkId>(["nextjs", "react-vite"]);
export const SET_LANG = new Set<CodeLanguageId>(["ts", "js"]);
export const SET_LINTER = new Set<LinterId>(["biome", "eslint", "none"]);
export const SET_NEXT_ROUTER = new Set<NextRouterMode>(["app", "pages", "api"]);
export const SET_BACKEND = new Set<BackendArchitectureId>([
  "frontend-only",
  "express-ts",
]);
export const SET_UI = new Set<UiLibraryId>([
  "none",
  "shadcn-ui",
  "heroui",
  "daisyui",
]);
export const SET_SHADCN_BASE = new Set<ShadcnBaseId>(["base", "radix"]);
export const SET_SHADCN_STYLE = new Set<ShadcnStyleId>([
  "nova",
  "vega",
  "maia",
]);
export const SET_SHADCN_COLOR = new Set<ShadcnBaseColorId>([
  "neutral",
  "stone",
  "zinc",
]);
export const SET_SHADCN_ICON = new Set<ShadcnIconLibraryId>([
  "lucide",
  "tabler",
]);
export const SET_GOOGLE_FONT = new Set<GoogleFontId>([
  "inter",
  "geist",
  "plus-jakarta-sans",
  "dm-sans",
  "poppins",
  "roboto",
  "outfit",
  "manrope",
  "space-grotesk",
  "custom",
]);
export const SET_GOOGLE_MONO_FONT = new Set<GoogleMonoFontId>([
  "none",
  "geist-mono",
  "jetbrains-mono",
  "fira-code",
  "ibm-plex-mono",
]);
export const SET_AUTH = new Set<AuthProviderId>(["none", "better-auth"]);
export const SET_PAYMENTS = new Set<PaymentProviderId>([
  "stripe",
  "sslcommerz",
]);
export const SET_DIRS = new Set<ProjectDirectoryId>([
  "components",
  "features",
  "hooks",
  "lib",
  "services",
  "types",
  "constants",
  "config",
  "styles",
  "public",
]);
export const SET_DB = new Set<DatabaseId>(["none", "mongodb-mongoose"]);
export const SET_STATE = new Set<StateToolId>([
  "none",
  "zustand",
  "redux-toolkit",
]);
export const SET_FETCH = new Set<DataFetchingId>([
  "none",
  "tanstack-query",
  "swr",
  "native-fetch",
]);
export const SET_FORM = new Set<FormToolId>(["none", "react-hook-form"]);
export const SET_VALIDATION = new Set<ValidationToolId>([
  "none",
  "zod",
  "valibot",
]);

export function stripControlChars(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return Array.from(raw)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join("")
    .trim()
    .slice(0, maxLen);
}

export function filterArray<T extends string>(
  raw: unknown,
  valid: Set<T>,
): T[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw.filter(
    (item): item is T => typeof item === "string" && valid.has(item as T),
  );
}

export function pickEnum<T extends string>(
  raw: unknown,
  valid: Set<T>,
): T | undefined {
  return typeof raw === "string" && valid.has(raw as T)
    ? (raw as T)
    : undefined;
}

export function pickBool(raw: unknown): boolean | undefined {
  return typeof raw === "boolean" ? raw : undefined;
}
