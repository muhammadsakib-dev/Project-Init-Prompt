import type { PackageManagerId } from "@/types";

export interface PmCommandSet {
  add: string;
  addDev: string;
  dlx: string;
  create: string;
  run: string;
  install: string;
}

export function getPmCommands(pm: PackageManagerId): PmCommandSet {
  switch (pm) {
    case "npm":
      return {
        add: "npm install",
        addDev: "npm install -D",
        dlx: "npx",
        create: "npm create",
        run: "npm run",
        install: "npm install",
      };
    case "yarn":
      return {
        add: "yarn add",
        addDev: "yarn add -D",
        dlx: "yarn dlx",
        create: "yarn create",
        run: "yarn",
        install: "yarn install",
      };
    case "bun":
      return {
        add: "bun add",
        addDev: "bun add -d",
        dlx: "bunx",
        create: "bun create",
        run: "bun run",
        install: "bun install",
      };
    case "pnpm":
      return {
        add: "pnpm add",
        addDev: "pnpm add -D",
        dlx: "pnpm dlx",
        create: "pnpm create",
        run: "pnpm",
        install: "pnpm install",
      };
  }
}
