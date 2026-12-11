import type { DailyCommandRow, ProjectSetupConfig } from "@/types";
import { getPmCommands } from "./pm-helpers";

export function buildDailyCommands(
  config: ProjectSetupConfig,
): DailyCommandRow[] {
  const pm = getPmCommands(config.packageManager);
  const split = config.backend === "express-ts";
  const rows: DailyCommandRow[] = [
    {
      id: "dev",
      task: "Start dev server",
      frontendCommand: `${pm.run} dev`,
      backendCommand: split
        ? `${pm.dlx} tsx watch --env-file=.env src/server.ts`
        : null,
    },
    {
      id: "build",
      task: "Production build",
      frontendCommand: `${pm.run} build`,
      backendCommand: split ? `${pm.dlx} tsc` : null,
    },
    {
      id: "start",
      task: "Production start",
      frontendCommand:
        config.framework === "react-vite"
          ? `${pm.run} preview`
          : `${pm.run} start`,
      backendCommand: split ? "node --env-file=.env dist/server.js" : null,
    },
  ];

  if (config.linter === "biome") {
    rows.push({
      id: "lint",
      task: "Lint & format (Biome)",
      frontendCommand: `${pm.dlx} @biomejs/biome check --write .`,
      backendCommand: split ? `${pm.dlx} @biomejs/biome check --write .` : null,
    });
  } else if (config.linter === "eslint") {
    rows.push({
      id: "lint",
      task: "Lint (ESLint)",
      frontendCommand: `${pm.run} lint`,
      backendCommand: split ? `${pm.dlx} eslint .` : null,
    });
  }

  if (config.language === "ts") {
    rows.push({
      id: "typecheck",
      task: "Type check (no build)",
      frontendCommand: `${pm.dlx} tsc --noEmit`,
      backendCommand: split ? `${pm.dlx} tsc --noEmit` : null,
    });
  }

  return rows;
}
