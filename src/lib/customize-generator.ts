import type { CustomizeSelections, GeneratedCustomizeOutput } from "@/types";
import {
  buildBackendEnvExample,
  buildFolderTreePreview,
  buildFrontendEnvExample,
  describeStackLabels,
  hasBackend,
  hasPkg,
  sanitizeProjectName,
} from "./customize-helpers";
import {
  buildCustomizeInitPrompt,
  buildCustomizeMetaPrompt,
} from "./customize-prompts";

function buildFrontendCommand(selections: CustomizeSelections): string {
  const backendActive = hasBackend(selections);
  const projectSlug = sanitizeProjectName(selections.projectName);
  const dirName = backendActive ? "frontend" : projectSlug;

  const lines: string[] = backendActive
    ? [
        `# 0. Create root workspace folder`,
        `mkdir ${projectSlug} && cd ${projectSlug}`,
        "",
        "# 1. Create Next.js app (TypeScript, Tailwind CSS, App Router, Biome)",
        `pnpm create next-app@latest ${dirName} --ts --tailwind --app --biome`,
        `cd ${dirName}`,
      ]
    : [
        "# 1. Create Next.js app (TypeScript, Tailwind CSS, App Router, Biome)",
        `pnpm create next-app@latest ${dirName} --ts --tailwind --app --biome`,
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
  if (!backendActive && hasPkg(selections, "resend")) pkgs.push("resend");

  if (pkgs.length > 0) {
    lines.push(
      "",
      "# 2. Install selected packages",
      `pnpm add ${pkgs.join(" ")}`,
    );
  }

  lines.push(
    "",
    `# 3. UI library (${selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI"})`,
    selections.uiLibrary === "shadcn"
      ? "pnpm dlx shadcn@latest init"
      : "pnpm add -D daisyui@latest",
  );

  return lines.join("\n");
}

function buildBackendCommand(selections: CustomizeSelections): string | null {
  if (!hasBackend(selections)) return null;

  const prodDeps = ["express"];
  if (hasPkg(selections, "backend-security")) {
    prodDeps.push("cors", "helmet", "express-rate-limit");
  }
  if (selections.database === "mongodb-mongoose") prodDeps.push("mongoose");
  prodDeps.push("zod");
  if (hasPkg(selections, "backend-security")) prodDeps.push("pino");
  if (selections.auth === "better-auth") prodDeps.push("better-auth");
  if (hasPkg(selections, "cloudinary")) prodDeps.push("cloudinary");
  if (hasPkg(selections, "resend")) prodDeps.push("resend");

  const devDeps = ["typescript", "tsx", "@types/node", "@types/express"];
  if (hasPkg(selections, "backend-security")) {
    devDeps.push("@types/cors", "pino-pretty");
  }
  devDeps.push("@biomejs/biome");

  const lines: string[] = [
    "mkdir backend && cd backend",
    "pnpm init",
    "",
    "# Production dependencies",
    `pnpm add ${prodDeps.join(" ")}`,
  ];

  if (selections.payments.length > 0) {
    lines.push("", "# Payment gateways");
    if (selections.payments.includes("sslcommerz")) {
      lines.push("pnpm add sslcommerz-lts            # Bangladesh payments");
    }
    if (selections.payments.includes("stripe")) {
      lines.push("pnpm add stripe                    # Global / test mode");
    }
  }

  lines.push(
    "",
    "# Development & TypeScript dependencies",
    `pnpm add -D ${devDeps.join(" ")}`,
    "",
    '# Initialize TypeScript & Biome (set "rootDir": "src" and "outDir": "dist" in tsconfig.json)',
    "pnpm tsc --init",
    "pnpm biome init",
  );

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
  };
}
