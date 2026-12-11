import { getPmCommands } from "@/lib/generators/pm-helpers";
import type { ProjectSetupConfig } from "@/types";

export type CommandCategory = "Development" | "Build" | "Lint & Format" | "Git";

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
  "Git",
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

  return items;
}
