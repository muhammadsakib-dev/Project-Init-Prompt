import { getPmCommands } from "@/lib/generators/pm-helpers";
import type { ProjectSetupConfig } from "@/types";

export type CommandCategory =
  | "Development"
  | "Build"
  | "Lint & Format"
  | "Testing"
  | "Git"
  | "Deployment";

export interface TerminalCommandItem {
  id: string;
  category: CommandCategory;
  title: string;
  description: string;
  command: string;
  scope?: string;
}

export const COMMAND_CATEGORIES: CommandCategory[] = [
  "Development",
  "Build",
  "Lint & Format",
  "Testing",
  "Git",
  "Deployment",
];

export function buildCategorizedCommands(
  config: ProjectSetupConfig,
): TerminalCommandItem[] {
  const pm = getPmCommands(config.packageManager);
  const split = config.backend === "express-ts";
  const items: TerminalCommandItem[] = [
    {
      id: "dev-frontend",
      category: "Development",
      title: split ? "Start frontend dev server" : "Start development server",
      description: "Launch local dev server with hot reload.",
      command: `${pm.run} dev`,
      scope: split ? "frontend/" : undefined,
    },
    {
      id: "dev-install",
      category: "Development",
      title: "Install dependencies",
      description: `Sync lockfile and node_modules with ${config.packageManager}.`,
      command: pm.install,
    },
  ];

  if (split) {
    items.push({
      id: "dev-backend",
      category: "Development",
      title: "Start Express API watcher",
      description: "Run TypeScript API with live reload and .env loading.",
      command: `${pm.dlx} tsx watch --env-file=.env src/server.ts`,
      scope: "backend/",
    });
  }

  if (config.database === "postgres-drizzle") {
    items.push({
      id: "dev-drizzle-push",
      category: "Development",
      title: "Push Drizzle schema",
      description: "Sync schema changes to PostgreSQL.",
      command: `${pm.dlx} drizzle-kit push`,
      scope: split ? "backend/" : undefined,
    });
  } else if (config.database === "postgres-prisma") {
    items.push({
      id: "dev-prisma-migrate",
      category: "Development",
      title: "Run Prisma dev migration",
      description: "Create and apply a local Prisma migration.",
      command: `${pm.dlx} prisma migrate dev`,
      scope: split ? "backend/" : undefined,
    });
  }

  if (config.docker.enabled && config.docker.generateCompose) {
    items.push({
      id: "dev-docker",
      category: "Development",
      title: "Start Docker Compose stack",
      description: "Boot local containers defined in docker-compose.yml.",
      command: "docker compose up --build",
    });
  }

  items.push(
    {
      id: "build-frontend",
      category: "Build",
      title: "Production build",
      description: "Compile and optimize production assets.",
      command: `${pm.run} build`,
      scope: split ? "frontend/" : undefined,
    },
    {
      id: "build-start",
      category: "Build",
      title: "Preview production build",
      description: "Serve the compiled production bundle locally.",
      command:
        config.framework === "react-vite"
          ? `${pm.run} preview`
          : `${pm.run} start`,
      scope: split ? "frontend/" : undefined,
    },
  );

  if (split) {
    items.push({
      id: "build-backend",
      category: "Build",
      title: "Compile Express backend",
      description: "Emit compiled JavaScript into dist/.",
      command: `${pm.dlx} tsc`,
      scope: "backend/",
    });
  }

  if (config.linter === "biome") {
    items.push(
      {
        id: "lint-biome-check",
        category: "Lint & Format",
        title: "Biome check",
        description: "Verify linting, formatting, and import sorting.",
        command: `${pm.dlx} @biomejs/biome check .`,
      },
      {
        id: "lint-biome-write",
        category: "Lint & Format",
        title: "Biome auto-fix & format",
        description: "Format files and apply safe lint fixes.",
        command: `${pm.dlx} @biomejs/biome check --write .`,
      },
    );
  } else if (config.linter === "eslint") {
    items.push({
      id: "lint-eslint",
      category: "Lint & Format",
      title: "Run ESLint",
      description: "Analyze source files for lint issues.",
      command: `${pm.run} lint`,
    });
  }

  if (config.language === "ts") {
    items.push({
      id: "lint-typecheck",
      category: "Lint & Format",
      title: "TypeScript type-check",
      description: "Check strict types without emitting output files.",
      command: `${pm.dlx} tsc --noEmit`,
    });
  }

  if (config.testing === "vitest" || config.testing === "both") {
    items.push(
      {
        id: "test-vitest",
        category: "Testing",
        title: "Run unit tests (Vitest)",
        description: "Execute unit and component tests once.",
        command: `${pm.dlx} vitest run`,
      },
      {
        id: "test-vitest-watch",
        category: "Testing",
        title: "Vitest watch mode",
        description: "Re-run affected unit tests on file save.",
        command: `${pm.dlx} vitest`,
      },
    );
  }

  if (config.testing === "playwright" || config.testing === "both") {
    items.push({
      id: "test-playwright",
      category: "Testing",
      title: "Run E2E tests (Playwright)",
      description: "Run headless browser end-to-end tests.",
      command: `${pm.dlx} playwright test`,
    });
  }

  if (config.testing === "none") {
    items.push({
      id: "test-verify",
      category: "Testing",
      title: "Verify build & types",
      description: "No test runner selected; run type-check to verify changes.",
      command: `${pm.dlx} tsc --noEmit`,
    });
  }

  items.push(
    {
      id: "git-status",
      category: "Git",
      title: "Inspect working tree",
      description: "Check modified, staged, and untracked files.",
      command: "git status -sb",
    },
    {
      id: "git-branch",
      category: "Git",
      title: "Create feature branch",
      description: "Branch cleanly off main before making changes.",
      command: "git checkout -b feat/your-feature",
    },
    {
      id: "git-diff",
      category: "Git",
      title: "Review unstaged diff",
      description: "Inspect line-by-line changes before committing.",
      command: "git diff --stat",
    },
  );

  if (config.deployTarget === "vercel") {
    items.push({
      id: "deploy-vercel",
      category: "Deployment",
      title: "Deploy to Vercel",
      description: "Trigger a production deployment via Vercel CLI.",
      command: "vercel --prod",
    });
  } else if (config.deployTarget === "cloudflare") {
    items.push({
      id: "deploy-cf",
      category: "Deployment",
      title: "Deploy with Wrangler",
      description: "Publish build output to Cloudflare.",
      command: `${pm.dlx} wrangler deploy`,
    });
  } else if (config.deployTarget === "netlify") {
    items.push({
      id: "deploy-netlify",
      category: "Deployment",
      title: "Deploy to Netlify",
      description: "Ship production build with Netlify CLI.",
      command: `${pm.dlx} netlify deploy --prod`,
    });
  } else {
    items.push({
      id: "deploy-docker",
      category: "Deployment",
      title: "Build production Docker image",
      description: "Build tagged container image for VPS deployment.",
      command: `docker build -t ${config.projectName}:latest .`,
    });
  }

  return items;
}
