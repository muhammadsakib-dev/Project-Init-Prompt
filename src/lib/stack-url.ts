import type {
  CustomAuthOption,
  CustomBackendOption,
  CustomCleanCodeRuleId,
  CustomDatabaseOption,
  CustomDeployTarget,
  CustomFileStructureOption,
  CustomizeSelections,
  CustomMaxLinesOption,
  CustomPackageId,
  CustomPackageManager,
  CustomPaymentGatewayId,
  CustomUiLibrary,
} from "@/types";

const VALID_PMS = new Set<CustomPackageManager>(["pnpm", "bun"]);
const VALID_BACKENDS = new Set<CustomBackendOption>([
  "none",
  "nextjs-fullstack",
  "express-ts",
]);
const VALID_UIS = new Set<CustomUiLibrary>(["shadcn", "daisyui"]);
const VALID_DBS = new Set<CustomDatabaseOption>([
  "none",
  "mongodb-mongoose",
  "postgres-drizzle",
  "postgres-prisma",
]);
const VALID_AUTHS = new Set<CustomAuthOption>(["none", "better-auth"]);
const VALID_PAYMENTS = new Set<CustomPaymentGatewayId>([
  "sslcommerz",
  "stripe",
]);
const VALID_STRUCTURES = new Set<CustomFileStructureOption>([
  "feature-based",
  "fullstack-split",
]);
const VALID_MAX_LINES = new Set<CustomMaxLinesOption>([250, 300, 350]);
const VALID_DEPLOYS = new Set<CustomDeployTarget>(["vercel", "docker-vps"]);
const VALID_RULES = new Set<CustomCleanCodeRuleId>([
  "zero-dead-code",
  "strict-no-any",
  "library-priority",
  "no-auto-git-build",
]);
const VALID_PKGS = new Set<CustomPackageId>([
  "lucide",
  "motion",
  "recharts",
  "rhf-zod",
  "zustand",
  "tanstack-query",
  "cloudinary",
  "resend",
  "backend-security",
]);

function filterValid<T extends string>(raw: string | null, set: Set<T>): T[] {
  if (raw === null) return [];
  if (raw.trim() === "") return [];
  return raw
    .split(",")
    .map((v) => v.trim() as T)
    .filter((v) => set.has(v));
}

export function encodeStackSearchParams(
  selections: CustomizeSelections,
): string {
  const params = new URLSearchParams();
  params.set("name", selections.projectName);
  params.set("pm", selections.packageManager);
  params.set("be", selections.backend);
  params.set("ui", selections.uiLibrary);
  params.set("db", selections.database);
  params.set("auth", selections.auth);
  params.set("pay", selections.payments.join(","));
  params.set("pkg", selections.packages.join(","));
  params.set("fs", selections.fileStructure);
  params.set("max", String(selections.maxFileLines));
  params.set("dep", selections.deployTarget);
  params.set("rules", selections.cleanCodeRules.join(","));
  if (selections.appPurpose.trim()) {
    params.set("purpose", selections.appPurpose.trim());
  }
  if (selections.coreModules.trim()) {
    params.set("modules", selections.coreModules.trim());
  }
  return params.toString();
}

function cleanTextParam(raw: string | null): string {
  if (!raw) return "";
  return Array.from(raw)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join("")
    .trim()
    .slice(0, 180);
}

export function parseStackFromSearch(
  search: string,
  fallback: CustomizeSelections,
): CustomizeSelections | null {
  const params = new URLSearchParams(search);
  if (!params.has("be") && !params.has("ui") && !params.has("name")) {
    return null;
  }

  const pm = params.get("pm") as CustomPackageManager | null;
  const be = params.get("be") as CustomBackendOption | null;
  const ui = params.get("ui") as CustomUiLibrary | null;
  const db = params.get("db") as CustomDatabaseOption | null;
  const auth = params.get("auth") as CustomAuthOption | null;
  const fs = params.get("fs") as CustomFileStructureOption | null;
  const maxNum = Number(params.get("max")) as CustomMaxLinesOption;
  const dep = params.get("dep") as CustomDeployTarget | null;

  return {
    projectName: params.get("name")?.slice(0, 80) || fallback.projectName,
    packageManager: pm && VALID_PMS.has(pm) ? pm : fallback.packageManager,
    backend: be && VALID_BACKENDS.has(be) ? be : fallback.backend,
    uiLibrary: ui && VALID_UIS.has(ui) ? ui : fallback.uiLibrary,
    database: db && VALID_DBS.has(db) ? db : fallback.database,
    auth: auth && VALID_AUTHS.has(auth) ? auth : fallback.auth,
    payments: params.has("pay")
      ? filterValid(params.get("pay"), VALID_PAYMENTS)
      : fallback.payments,
    packages: params.has("pkg")
      ? filterValid(params.get("pkg"), VALID_PKGS)
      : fallback.packages,
    fileStructure: fs && VALID_STRUCTURES.has(fs) ? fs : fallback.fileStructure,
    maxFileLines: VALID_MAX_LINES.has(maxNum) ? maxNum : fallback.maxFileLines,
    deployTarget: dep && VALID_DEPLOYS.has(dep) ? dep : fallback.deployTarget,
    cleanCodeRules: params.has("rules")
      ? filterValid(params.get("rules"), VALID_RULES)
      : fallback.cleanCodeRules,
    appPurpose: cleanTextParam(params.get("purpose")),
    coreModules: cleanTextParam(params.get("modules")),
  };
}
