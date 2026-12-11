import { sanitizeProjectName } from "@/lib/reconcile-config";
import type {
  GeneratedFileItem,
  PackageManagerId,
  ProjectSetupConfig,
} from "@/types";
import { buildEnvFiles } from "./env-files";

function envVar(name: string, fallback?: string): string {
  const inner = fallback ? `${name}:-${fallback}` : name;
  return `$${"{"}${inner}}`;
}

function pmInstallSnippet(pm: PackageManagerId): {
  baseImage: string;
  setup: string[];
  installCmd: string;
  buildCmd: string;
  runDevCmd: string;
  runStartCmd: string;
} {
  switch (pm) {
    case "pnpm":
      return {
        baseImage: "node:22-alpine",
        setup: [
          "RUN corepack enable && corepack prepare pnpm@latest --activate",
        ],
        installCmd: "pnpm install --frozen-lockfile",
        buildCmd: "pnpm run build",
        runDevCmd: '["pnpm", "dev"]',
        runStartCmd: '["pnpm", "start"]',
      };
    case "yarn":
      return {
        baseImage: "node:22-alpine",
        setup: ["RUN corepack enable"],
        installCmd: "yarn install --frozen-lockfile",
        buildCmd: "yarn build",
        runDevCmd: '["yarn", "dev"]',
        runStartCmd: '["yarn", "start"]',
      };
    case "bun":
      return {
        baseImage: "oven/bun:1-alpine",
        setup: [],
        installCmd: "bun install --frozen-lockfile",
        buildCmd: "bun run build",
        runDevCmd: '["bun", "run", "dev"]',
        runStartCmd: '["bun", "run", "start"]',
      };
    case "npm":
      return {
        baseImage: "node:22-alpine",
        setup: [],
        installCmd: "npm ci",
        buildCmd: "npm run build",
        runDevCmd: '["npm", "run", "dev"]',
        runStartCmd: '["npm", "run", "start"]',
      };
  }
}

function lockfileFor(pm: PackageManagerId): string {
  switch (pm) {
    case "pnpm":
      return "pnpm-lock.yaml";
    case "yarn":
      return "yarn.lock";
    case "bun":
      return "bun.lock*";
    case "npm":
      return "package-lock.json";
  }
}

function buildAppDockerfile(
  config: ProjectSetupConfig,
  isBackend = false,
): string {
  const pm = pmInstallSnippet(config.packageManager);
  const lockfile = lockfileFor(config.packageManager);
  const port = isBackend ? "4000" : "3000";

  if (
    !config.docker.multiStage &&
    config.docker.environment === "development"
  ) {
    return [
      `FROM ${pm.baseImage}`,
      "WORKDIR /app",
      ...pm.setup,
      `COPY package.json ${lockfile}* ./`,
      `RUN ${pm.installCmd}`,
      "COPY . .",
      `EXPOSE ${port}`,
      `CMD ${pm.runDevCmd}`,
    ].join("\n");
  }

  return [
    `FROM ${pm.baseImage} AS base`,
    "WORKDIR /app",
    ...pm.setup,
    "",
    "FROM base AS deps",
    `COPY package.json ${lockfile}* ./`,
    `RUN ${pm.installCmd}`,
    "",
    "FROM base AS builder",
    "COPY --from=deps /app/node_modules ./node_modules",
    "COPY . .",
    `RUN ${pm.buildCmd}`,
    "",
    "FROM base AS runner",
    "ENV NODE_ENV=production",
    "COPY --from=builder /app ./",
    `EXPOSE ${port}`,
    isBackend ? 'CMD ["node", "dist/server.js"]' : `CMD ${pm.runStartCmd}`,
  ].join("\n");
}

function buildComposeFile(config: ProjectSetupConfig): string {
  const slug = sanitizeProjectName(config.projectName);
  const split = config.backend === "express-ts";
  const envFiles = buildEnvFiles(config);
  const lines: string[] = ["services:"];
  const dependsOn: string[] = [];

  if (config.docker.services.includes("postgres")) dependsOn.push("postgres");
  if (config.docker.services.includes("mongodb")) dependsOn.push("mongodb");
  if (config.docker.services.includes("redis")) dependsOn.push("redis");

  if (split) {
    lines.push(
      "  frontend:",
      "    build:",
      "      context: ./frontend",
      `    container_name: ${slug}-frontend`,
      "    ports:",
      '      - "3000:3000"',
    );
    if (envFiles.frontendEnvExample) {
      lines.push(
        "    env_file:",
        "      - path: ./frontend/.env",
        "        required: false",
      );
    }
    lines.push(
      "    depends_on:",
      "      - backend",
      "",
      "  backend:",
      "    build:",
      "      context: ./backend",
      `    container_name: ${slug}-backend`,
      "    ports:",
      '      - "4000:4000"',
    );
    if (envFiles.backendEnvExample) {
      lines.push(
        "    env_file:",
        "      - path: ./backend/.env",
        "        required: false",
      );
    }
    if (dependsOn.length > 0) {
      lines.push("    depends_on:");
      for (const dep of dependsOn) lines.push(`      - ${dep}`);
    }
  } else {
    lines.push(
      "  app:",
      "    build:",
      "      context: .",
      `    container_name: ${slug}-app`,
      "    ports:",
      '      - "3000:3000"',
    );
    if (envFiles.frontendEnvExample) {
      lines.push(
        "    env_file:",
        "      - path: .env",
        "        required: false",
      );
    }
    if (dependsOn.length > 0) {
      lines.push("    depends_on:");
      for (const dep of dependsOn) lines.push(`      - ${dep}`);
    }
  }

  const volumes: string[] = [];
  if (config.docker.services.includes("postgres")) {
    volumes.push("postgres_data");
    lines.push(
      "",
      "  postgres:",
      "    image: postgres:17-alpine",
      `    container_name: ${slug}-postgres`,
      "    environment:",
      `      POSTGRES_USER: ${envVar("POSTGRES_USER", "postgres")}`,
      `      POSTGRES_PASSWORD: ${envVar("POSTGRES_PASSWORD", "postgres")}`,
      `      POSTGRES_DB: ${envVar("POSTGRES_DB", slug.replace(/-/g, "_"))}`,
      "    ports:",
      '      - "5432:5432"',
      "    volumes:",
      "      - postgres_data:/var/lib/postgresql/data",
    );
  }

  if (config.docker.services.includes("mongodb")) {
    volumes.push("mongo_data");
    lines.push(
      "",
      "  mongodb:",
      "    image: mongo:8",
      `    container_name: ${slug}-mongo`,
      "    ports:",
      '      - "27017:27017"',
      "    volumes:",
      "      - mongo_data:/data/db",
    );
  }

  if (config.docker.services.includes("redis")) {
    lines.push(
      "",
      "  redis:",
      "    image: redis:7-alpine",
      `    container_name: ${slug}-redis`,
      "    ports:",
      '      - "6379:6379"',
    );
  }

  if (volumes.length > 0) {
    lines.push("", "volumes:");
    for (const vol of volumes) lines.push(`  ${vol}:`);
  }

  return lines.join("\n");
}

export function buildDockerFiles(
  config: ProjectSetupConfig,
): GeneratedFileItem[] {
  if (!config.docker.enabled) return [];

  const files: GeneratedFileItem[] = [];
  const split = config.backend === "express-ts";

  if (config.docker.generateDockerfile) {
    files.push({
      id: "dockerfile-main",
      path: split ? "frontend/Dockerfile" : "Dockerfile",
      label: split ? "frontend/Dockerfile" : "Dockerfile",
      language: "dockerfile",
      description: `${config.docker.multiStage ? "Multi-stage" : "Single-stage"} ${config.packageManager} container build`,
      content: buildAppDockerfile(config, false),
    });

    if (split) {
      files.push({
        id: "dockerfile-backend",
        path: "backend/Dockerfile",
        label: "backend/Dockerfile",
        language: "dockerfile",
        description: "Express TypeScript production container",
        content: buildAppDockerfile(config, true),
      });
    }
  }

  if (config.docker.generateCompose) {
    files.push({
      id: "docker-compose",
      path: "docker-compose.yml",
      label: "docker-compose.yml",
      language: "yaml",
      description: "Full local orchestration with selected backing services",
      content: buildComposeFile(config),
    });
  }

  return files;
}
