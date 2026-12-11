import { sanitizeProjectName } from "@/lib/reconcile-config";
import { PROJECT_DIRECTORIES } from "@/registry";
import type { DirectoryPurposeItem, ProjectSetupConfig } from "@/types";

function getFrameworkEntryFolder(config: ProjectSetupConfig): {
  rootLabel: string;
  routesDir: string;
  routesPurpose: string;
  routesFiles: string;
} {
  const prefix = config.framework === "nextjs" && !config.srcDir ? "" : "src/";
  switch (config.framework) {
    case "nextjs":
      if (config.nextjs.router === "api") {
        return {
          rootLabel: prefix || "./",
          routesDir: `${prefix}app/api/`,
          routesPurpose: "Next.js Route Handlers API endpoints",
          routesFiles: "health/route.ts",
        };
      }
      return {
        rootLabel: prefix || "./",
        routesDir:
          config.nextjs.router === "app" ? `${prefix}app/` : `${prefix}pages/`,
        routesPurpose:
          config.nextjs.router === "app"
            ? "Next.js App Router pages, layouts, and Route Handlers"
            : "Next.js Pages Router entries and API routes",
        routesFiles:
          config.nextjs.router === "app"
            ? "page.tsx, layout.tsx, loading.tsx, error.tsx"
            : "index.tsx, _app.tsx, api/health.ts",
      };
    case "nuxt":
      return {
        rootLabel: "./",
        routesDir: "app/ & server/",
        routesPurpose:
          "Nuxt pages, server/ Nitro API routes, and auto-imported composables",
        routesFiles: "app.vue, pages/index.vue, server/api/health.ts",
      };
    case "react-vite":
      return {
        rootLabel: "src/",
        routesDir: "src/pages/",
        routesPurpose: "Client-side application routes and root mount",
        routesFiles: "App.tsx, main.tsx",
      };
  }
}

function buildPatternBranch(config: ProjectSetupConfig): string[] {
  const baseIndent = config.backend === "express-ts" ? "│   │   " : "│   ";
  const dirs = config.directories.filter(
    (d) => d !== "public" && d !== "tests",
  );
  const lines: string[] = [];

  for (const dirId of dirs) {
    const isLastCustom = dirId === dirs[dirs.length - 1];
    const branch = isLastCustom ? "└──" : "├──";
    lines.push(`${baseIndent}${branch} ${dirId}/`);
  }

  if (config.architecturePattern === "domain-driven") {
    lines.push(
      `${baseIndent}├── domain/       # Entities & repository interfaces`,
    );
    lines.push(`${baseIndent}└── application/  # Use-cases & DTO mappers`);
  } else if (config.architecturePattern === "clean") {
    lines.push(`${baseIndent}├── domain/`);
    lines.push(`${baseIndent}├── use-cases/`);
    lines.push(`${baseIndent}└── infra/`);
  }

  return lines;
}

export function buildFolderBlueprint(config: ProjectSetupConfig): {
  folderTree: string;
  directoryGuide: DirectoryPurposeItem[];
} {
  const slug = sanitizeProjectName(config.projectName);
  const split = config.backend === "express-ts";
  const entry = getFrameworkEntryFolder(config);
  const ext = config.language === "ts" ? "ts" : "js";

  const treeLines: string[] = [`${slug}/`];

  if (split) {
    treeLines.push(
      "├── frontend/",
      `│   ├── ${entry.routesDir}`,
      ...buildPatternBranch(config),
    );
    if (config.directories.includes("public")) {
      treeLines.push("│   ├── public/");
    }
    treeLines.push("│   ├── .env.example");
    if (config.includeProjectAgentsMd || config.nextjs.agentsMd) {
      treeLines.push("│   └── AGENTS.md");
    }
    treeLines.push(
      "├── backend/",
      "│   ├── src/",
      "│   │   ├── config/       # env.ts, db.ts",
      "│   │   ├── middleware/   # security, auth, error handler",
      "│   │   ├── routes/       # Express REST endpoints",
      "│   │   ├── services/     # Business logic",
      `│   │   └── server.${ext}`,
      "│   ├── .env.example",
      ...(config.includeProjectAgentsMd ? ["│   └── AGENTS.md"] : []),
    );
  } else {
    treeLines.push(`├── ${entry.routesDir}`);
    if (config.srcDir || config.framework !== "nextjs") {
      treeLines.push(...buildPatternBranch(config));
    } else {
      for (const dirId of config.directories) {
        if (dirId !== "public" && dirId !== "tests") {
          treeLines.push(`├── ${dirId}/`);
        }
      }
    }
    if (config.directories.includes("public")) {
      treeLines.push("├── public/");
    }
    if (config.directories.includes("tests")) {
      treeLines.push("├── tests/");
    }
    if (config.includeProjectAgentsMd || config.nextjs.agentsMd) {
      treeLines.push("├── AGENTS.md");
    }
  }

  if (config.docker.enabled) {
    if (config.docker.generateDockerfile) treeLines.push("├── Dockerfile");
    if (config.docker.generateCompose) treeLines.push("├── docker-compose.yml");
  }
  if (config.linter === "biome") treeLines.push("├── biome.json");
  if (config.linter === "eslint") treeLines.push("├── eslint.config.mjs");
  if (config.qualityTools.includes("prettier")) {
    treeLines.push("├── .prettierrc");
  }
  if (config.qualityTools.includes("editorconfig")) {
    treeLines.push("└── .editorconfig");
  }

  const guide: DirectoryPurposeItem[] = [
    {
      path: split ? `frontend/${entry.routesDir}` : entry.routesDir,
      purpose: entry.routesPurpose,
      keyFiles: entry.routesFiles,
    },
  ];

  for (const dir of PROJECT_DIRECTORIES) {
    if (!config.directories.includes(dir.id)) continue;
    const prefix =
      dir.id === "public" || dir.id === "tests"
        ? split
          ? "frontend/"
          : ""
        : split
          ? `frontend/${entry.rootLabel}`
          : entry.rootLabel === "./"
            ? ""
            : entry.rootLabel;
    guide.push({
      path: `${prefix}${dir.label}`.replace("./", ""),
      purpose: dir.purpose,
      keyFiles: dir.keyFiles,
    });
  }

  if (split) {
    guide.push({
      path: "backend/src/",
      purpose:
        "Express TypeScript API routes, controllers, middleware & services",
      keyFiles: `server.${ext}, config/env.${ext}, routes/health.${ext}`,
    });
  }

  return {
    folderTree: treeLines.join("\n"),
    directoryGuide: guide,
  };
}
