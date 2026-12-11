import { sanitizeProjectName } from "@/lib/reconcile-config";
import type { ProjectSetupConfig } from "@/types";
import { collectClientRuntimeDeps, collectDevDeps } from "./cli-deps";
import { getPmCommands, type PmCommandSet } from "./pm-helpers";

function buildCreateCommand(
  config: ProjectSetupConfig,
  pm: PmCommandSet,
  targetDir: string,
): string {
  const isTs = config.language === "ts";

  switch (config.framework) {
    case "nextjs": {
      const n = config.nextjs;
      const flags = [
        isTs ? "--ts" : "--js",
        "--tailwind",
        "--biome",
        n.router === "api"
          ? "--api"
          : n.router === "app"
            ? "--app"
            : "--no-app",
        "--src-dir",
        "--turbopack",
        "--react-compiler",
        ...(n.router === "app"
          ? [n.cacheComponents ? "--cache-components" : "--no-cache-components"]
          : []),
        "--agents-md",
        "--no-agent-feedback",
        "--empty",
        '--import-alias "@/*"',
        `--use-${config.packageManager}`,
        "--yes",
      ].join(" ");
      return `${pm.dlx} create-next-app@latest ${targetDir} ${flags}`;
    }
    case "react-vite": {
      const tpl = isTs
        ? config.reactVite.swc
          ? "react-swc-ts"
          : "react-ts"
        : config.reactVite.swc
          ? "react-swc"
          : "react";
      const sep = config.packageManager === "npm" ? " --" : "";
      return `${pm.create} vite@latest ${targetDir}${sep} --template ${tpl}`;
    }
  }
}

function buildBackendCommand(
  config: ProjectSetupConfig,
  pm: PmCommandSet,
  slug: string,
): string {
  const beDeps = ["express", "cors", "dotenv"];
  if (config.schemaValidation === "zod") beDeps.push("zod");
  if (config.schemaValidation === "valibot") beDeps.push("valibot");
  if (config.backendSecurity) beDeps.push("helmet", "express-rate-limit");
  if (config.pinoLogging) beDeps.push("pino");
  if (config.sentryMonitoring) beDeps.push("@sentry/node");
  if (config.database === "mongodb-mongoose") beDeps.push("mongoose");
  if (config.authEnabled) beDeps.push("better-auth");
  if (config.paymentsEnabled) {
    if (config.paymentProviders.includes("stripe")) beDeps.push("stripe");
    if (config.paymentProviders.includes("sslcommerz")) {
      beDeps.push("sslcommerz-lts");
    }
  }

  const beDev = [
    "typescript",
    "tsx",
    "@types/node",
    "@types/express",
    "@types/cors",
  ];
  if (config.linter === "biome") beDev.push("@biomejs/biome");
  if (config.pinoLogging) beDev.push("pino-pretty");

  return [
    `mkdir ${slug}/backend && cd ${slug}/backend`,
    "npm init -y",
    `${pm.add} ${Array.from(new Set(beDeps)).join(" ")}`,
    `${pm.addDev} ${Array.from(new Set(beDev)).join(" ")}`,
    `${pm.dlx} tsc --init`,
  ].join("\n");
}

export function buildCliCommands(config: ProjectSetupConfig): {
  createCommand: string;
  installFrontendCommand: string;
  installBackendCommand: string | null;
  manualCommandsText: string;
  runCommands: string[];
} {
  const pm = getPmCommands(config.packageManager);
  const slug = sanitizeProjectName(config.projectName);
  const split = config.backend === "express-ts";
  const feTarget = split ? `${slug}/frontend` : slug;

  const createLine = buildCreateCommand(config, pm, feTarget);
  const feLines: string[] = [createLine, `cd ${feTarget}`];

  const runtimeDeps = collectClientRuntimeDeps(config);
  const devDeps = collectDevDeps(config);
  if (runtimeDeps.length > 0) {
    feLines.push(`${pm.add} ${runtimeDeps.join(" ")}`);
  }
  if (devDeps.length > 0) {
    feLines.push(`${pm.addDev} ${devDeps.join(" ")}`);
  }

  if (config.uiLibrary === "shadcn-ui") {
    const tpl = config.framework === "nextjs" ? "next" : "vite";
    const preset = `${config.shadcn.base}-${config.shadcn.style}`;
    const cssVarFlag = config.shadcn.cssVariables ? "" : " --no-css-variables";
    const primitives = config.shadcn.starterPrimitives.join(" ");
    feLines.push(
      `${pm.dlx} shadcn@latest init -t ${tpl} -b ${config.shadcn.base} -p ${preset}${cssVarFlag} -y ${primitives}`.trim(),
    );
  }

  const installFrontendCommand = feLines.join("\n");
  const installBackendCommand = split
    ? buildBackendCommand(config, pm, slug)
    : null;

  const manualCommandsText = installBackendCommand
    ? `# 1. Frontend\n${installFrontendCommand}\n\n# 2. Backend (Express API)\n${installBackendCommand}`
    : installFrontendCommand;

  const runCommands = [`${pm.run} dev`];
  if (config.language === "ts") {
    runCommands.push(`${pm.dlx} tsc --noEmit`);
  }
  if (config.linter === "biome") {
    runCommands.push(`${pm.dlx} @biomejs/biome check --write .`);
  } else if (config.linter === "eslint") {
    runCommands.push(`${pm.run} lint`);
  }

  return {
    createCommand: createLine,
    installFrontendCommand,
    installBackendCommand,
    manualCommandsText,
    runCommands,
  };
}
