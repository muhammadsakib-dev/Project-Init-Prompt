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
        config.tailwind ? "--tailwind" : "--no-tailwind",
        config.linter === "biome"
          ? "--biome"
          : config.linter === "eslint"
            ? "--eslint"
            : "--no-linter",
        n.router === "api"
          ? "--api"
          : n.router === "app"
            ? "--app"
            : "--no-app",
        config.srcDir ? "--src-dir" : "--no-src-dir",
        n.turbopack ? "--turbopack" : "--webpack",
        n.reactCompiler ? "--react-compiler" : "--no-react-compiler",
        ...(n.router === "app"
          ? [n.cacheComponents ? "--cache-components" : "--no-cache-components"]
          : []),
        n.agentsMd ? "--agents-md" : "--no-agents-md",
        n.agentFeedback ? "--agent-feedback" : "--no-agent-feedback",
        ...(n.empty ? ["--empty"] : []),
        ...(n.disableGit ? ["--disable-git"] : []),
        `--import-alias "${config.importAlias}"`,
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
    case "nuxt":
      return `${pm.dlx} nuxi@latest init ${targetDir} --packageManager ${config.packageManager} --gitInit`;
  }
}

function buildBackendCommand(
  config: ProjectSetupConfig,
  pm: PmCommandSet,
  slug: string,
): string {
  const beDeps = ["express", "cors", "dotenv", "zod"];
  if (config.backendSecurity) beDeps.push("helmet", "express-rate-limit");
  if (config.pinoLogging) beDeps.push("pino");
  if (config.sentryMonitoring) beDeps.push("@sentry/node");
  if (config.database === "postgres-drizzle") beDeps.push("drizzle-orm", "pg");
  if (config.database === "postgres-prisma") beDeps.push("@prisma/client");
  if (config.database === "mongodb-mongoose") beDeps.push("mongoose");
  if (config.authEnabled) {
    if (config.authProvider === "better-auth") beDeps.push("better-auth");
    if (config.authProvider === "authjs") beDeps.push("@auth/express");
    if (config.authProvider === "clerk") beDeps.push("@clerk/express");
    if (config.authProvider === "supabase") {
      beDeps.push("@supabase/supabase-js");
    }
  }
  if (config.paymentsEnabled) {
    if (config.paymentProviders.includes("stripe")) beDeps.push("stripe");
    if (config.paymentProviders.includes("sslcommerz")) {
      beDeps.push("sslcommerz-lts");
    }
    if (config.paymentProviders.includes("lemon-squeezy")) {
      beDeps.push("@lemonsqueezy/lemonsqueezy.js");
    }
    if (config.paymentProviders.includes("paddle")) {
      beDeps.push("@paddle/paddle-node-sdk");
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
  if (config.database === "postgres-drizzle") {
    beDev.push("drizzle-kit", "@types/pg");
  }
  if (config.database === "postgres-prisma") beDev.push("prisma");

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
  } else if (config.uiLibrary === "nuxt-ui") {
    feLines.push(`${pm.dlx} nuxi module add ui`);
  } else if (config.uiLibrary === "shadcn-vue") {
    feLines.push(`${pm.dlx} shadcn-vue@latest init`);
  }

  if (config.framework === "nuxt" && config.googleFont.enabled) {
    feLines.push(`${pm.dlx} nuxi module add fonts`);
  }

  const installBackendCommand = split
    ? buildBackendCommand(config, pm, slug)
    : null;

  const runCommands = [`${pm.run} dev`];
  if (config.qualityTools.includes("typecheck") && config.language === "ts") {
    runCommands.push(`${pm.dlx} tsc --noEmit`);
  }
  if (config.linter === "biome") {
    runCommands.push(`${pm.dlx} @biomejs/biome check --write .`);
  } else if (config.linter === "eslint") {
    runCommands.push(`${pm.run} lint`);
  }
  if (config.docker.enabled && config.docker.generateCompose) {
    runCommands.push("docker compose up --build");
  }

  return {
    createCommand: createLine,
    installFrontendCommand: feLines.join("\n"),
    installBackendCommand,
    runCommands,
  };
}
