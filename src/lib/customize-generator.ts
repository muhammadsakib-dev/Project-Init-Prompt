import type { CustomizeSelections, GeneratedCustomizeOutput } from "@/types";
import {
  buildBackendEnvExample,
  buildFolderTreePreview,
  buildFrontendEnvExample,
  describeStackLabels,
  hasPkg,
  hasSplitBackend,
  sanitizeProjectName,
} from "./customize-helpers";
import {
  buildCustomizeInitPrompt,
  buildCustomizeMetaPrompt,
} from "./customize-prompts";
import { buildDirectAgentsFiles, buildFeaturePrompts } from "./feature-prompts";
import { buildVerifiedPackages } from "./package-registry";

function getPmHelpers(pm: CustomizeSelections["packageManager"]) {
  const isBun = pm === "bun";
  return {
    createNext: (dirName: string) =>
      isBun
        ? `bun create next-app@latest ${dirName} --ts --tailwind --app --src-dir --biome --use-bun`
        : `pnpm create next-app@latest ${dirName} --ts --tailwind --app --src-dir --biome`,
    add: (pkgs: string[]) => `${pm} add ${pkgs.join(" ")}`,
    addDev: (pkgs: string[]) =>
      `${pm} add ${isBun ? "-d" : "-D"} ${pkgs.join(" ")}`,
    shadcnInit: isBun
      ? "bunx --bun shadcn@latest init"
      : "pnpm dlx shadcn@latest init",
    daisyInstall: isBun
      ? 'bun add -d daisyui@latest  # then add @plugin "daisyui"; to globals.css'
      : 'pnpm add -D daisyui@latest  # then add @plugin "daisyui"; to globals.css',
    initPkg: isBun ? "bun init -y" : "pnpm init",
    exec: (cmd: string) => (isBun ? `bunx ${cmd}` : `pnpm exec ${cmd}`),
  };
}

function buildFrontendCommand(selections: CustomizeSelections): string {
  const splitBackend = hasSplitBackend(selections);
  const nextFullStack = selections.backend === "nextjs-fullstack";
  const projectSlug = sanitizeProjectName(selections.projectName);
  const dirName = splitBackend ? "frontend" : projectSlug;
  const pm = getPmHelpers(selections.packageManager);

  const lines: string[] = splitBackend
    ? [
        "# 0. Create root workspace folder",
        `mkdir ${projectSlug} && cd ${projectSlug}`,
        "",
        "# 1. Create Next.js app (TypeScript, Tailwind CSS, App Router, Src, Biome)",
        pm.createNext(dirName),
        `cd ${dirName}`,
      ]
    : [
        "# 1. Create Next.js app (TypeScript, Tailwind CSS, App Router, Src, Biome)",
        pm.createNext(dirName),
        `cd ${dirName}`,
      ];

  const pkgs: string[] = [];
  if (hasPkg(selections, "lucide")) pkgs.push("lucide-react");
  if (hasPkg(selections, "motion")) pkgs.push("motion");
  if (hasPkg(selections, "recharts")) pkgs.push("recharts");
  if (hasPkg(selections, "zustand")) pkgs.push("zustand");
  if (hasPkg(selections, "rhf-zod")) {
    pkgs.push("react-hook-form", "zod", "@hookform/resolvers");
  }
  if (hasPkg(selections, "tanstack-query")) pkgs.push("@tanstack/react-query");
  if (selections.auth === "better-auth") pkgs.push("better-auth");
  if (!splitBackend && hasPkg(selections, "resend")) pkgs.push("resend");

  if (nextFullStack) {
    if (selections.database === "mongodb-mongoose") pkgs.push("mongoose");
    if (selections.database === "postgres-drizzle")
      pkgs.push("drizzle-orm", "postgres");
    if (selections.database === "postgres-prisma") pkgs.push("@prisma/client");
    if (hasPkg(selections, "cloudinary")) pkgs.push("cloudinary");
    if (selections.payments.includes("sslcommerz")) pkgs.push("sslcommerz-lts");
    if (selections.payments.includes("stripe")) pkgs.push("stripe");
  }

  if (pkgs.length > 0) {
    lines.push("", "# 2. Install selected packages", pm.add(pkgs));
  }

  if (nextFullStack && selections.database === "postgres-drizzle") {
    lines.push("", "# Drizzle CLI", pm.addDev(["drizzle-kit"]));
  } else if (nextFullStack && selections.database === "postgres-prisma") {
    lines.push(
      "",
      "# Prisma CLI & init",
      pm.addDev(["prisma"]),
      pm.exec("prisma init"),
    );
  }

  lines.push(
    "",
    `# 3. UI library (${selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI"})`,
    selections.uiLibrary === "shadcn" ? pm.shadcnInit : pm.daisyInstall,
  );

  if (splitBackend) {
    lines.push("", "# 4. Return to workspace root", "cd ..");
  }

  return lines.join("\n");
}

function buildBackendCommand(selections: CustomizeSelections): string | null {
  if (!hasSplitBackend(selections)) return null;
  const pm = getPmHelpers(selections.packageManager);

  const prodDeps = ["express"];
  if (hasPkg(selections, "backend-security")) {
    prodDeps.push("cors", "helmet", "express-rate-limit");
  }
  if (selections.database === "mongodb-mongoose") prodDeps.push("mongoose");
  if (selections.database === "postgres-drizzle")
    prodDeps.push("drizzle-orm", "postgres");
  if (selections.database === "postgres-prisma")
    prodDeps.push("@prisma/client");
  prodDeps.push("zod");
  if (hasPkg(selections, "backend-security")) prodDeps.push("pino");
  if (selections.auth === "better-auth") prodDeps.push("better-auth");
  if (hasPkg(selections, "cloudinary")) prodDeps.push("cloudinary");
  if (hasPkg(selections, "resend")) prodDeps.push("resend");

  const devDeps = ["typescript", "tsx", "@types/node", "@types/express"];
  if (hasPkg(selections, "backend-security")) {
    devDeps.push("@types/cors", "pino-pretty");
  }
  if (selections.database === "postgres-drizzle") devDeps.push("drizzle-kit");
  if (selections.database === "postgres-prisma") devDeps.push("prisma");
  devDeps.push("@biomejs/biome");

  const lines: string[] = [
    "mkdir backend && cd backend",
    pm.initPkg,
    "",
    "# Production dependencies",
    pm.add(prodDeps),
  ];

  if (selections.payments.length > 0) {
    lines.push("", "# Payment gateways");
    if (selections.payments.includes("sslcommerz")) {
      lines.push(
        `${pm.add(["sslcommerz-lts"])}            # Bangladesh payments`,
      );
    }
    if (selections.payments.includes("stripe")) {
      lines.push(
        `${pm.add(["stripe"])}                    # Global / test mode`,
      );
    }
  }

  lines.push(
    "",
    "# Development & TypeScript dependencies",
    pm.addDev(devDeps),
    "",
    '# Initialize TypeScript & Biome (set "rootDir": "src" and "outDir": "dist" in tsconfig.json)',
    pm.exec("tsc --init"),
    pm.exec("biome init"),
  );

  if (selections.database === "postgres-prisma") {
    lines.push(pm.exec("prisma init"));
  }

  return lines.join("\n");
}

export function generateCustomizeOutput(
  selections: CustomizeSelections,
): GeneratedCustomizeOutput {
  const stackBadges = describeStackLabels(selections);
  return {
    stackBadges,
    frontendCommand: buildFrontendCommand(selections),
    backendCommand: buildBackendCommand(selections),
    frontendEnvExample: buildFrontendEnvExample(selections),
    backendEnvExample: buildBackendEnvExample(selections),
    folderTree: buildFolderTreePreview(selections),
    initPrompt: buildCustomizeInitPrompt(selections, stackBadges),
    metaPrompt: buildCustomizeMetaPrompt(selections, stackBadges),
    directAgentsFiles: buildDirectAgentsFiles(selections, stackBadges),
    featurePrompts: buildFeaturePrompts(selections, stackBadges),
    verifiedPackages: buildVerifiedPackages(selections),
  };
}
