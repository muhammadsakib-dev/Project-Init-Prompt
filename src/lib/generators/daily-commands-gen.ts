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

  if (config.database === "postgres-drizzle") {
    rows.push({
      id: "db-push",
      task: "Drizzle push & studio",
      frontendCommand: split ? "—" : `${pm.dlx} drizzle-kit push`,
      backendCommand: split ? `${pm.dlx} drizzle-kit push` : null,
    });
  } else if (config.database === "postgres-prisma") {
    rows.push({
      id: "db-migrate",
      task: "Prisma migrate dev",
      frontendCommand: split ? "—" : `${pm.dlx} prisma migrate dev`,
      backendCommand: split ? `${pm.dlx} prisma migrate dev` : null,
    });
  }

  if (config.testing === "vitest" || config.testing === "both") {
    rows.push({
      id: "test-unit",
      task: "Run unit tests (Vitest)",
      frontendCommand: `${pm.dlx} vitest run`,
      backendCommand: null,
    });
  }

  if (config.testing === "playwright" || config.testing === "both") {
    rows.push({
      id: "test-e2e",
      task: "Run E2E tests (Playwright)",
      frontendCommand: `${pm.dlx} playwright test`,
      backendCommand: null,
    });
  }

  if (config.docker.enabled && config.docker.generateCompose) {
    rows.push({
      id: "docker",
      task: "Start Docker Compose stack",
      frontendCommand: "docker compose up --build",
      backendCommand: null,
    });
  }

  return rows;
}
