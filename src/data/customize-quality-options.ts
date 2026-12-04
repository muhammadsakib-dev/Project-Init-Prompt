import type {
  CustomCleanCodeRuleId,
  CustomFileStructureOption,
  CustomMaxLinesOption,
} from "@/types";

export const FILE_STRUCTURE_OPTIONS: {
  value: CustomFileStructureOption;
  label: string;
  tree: string;
  hint: string;
}[] = [
  {
    value: "feature-based",
    label: "Frontend Feature Pattern",
    tree: "feature/{page.tsx, loading.tsx, error.tsx, FeatureClient.tsx, components/index.ts} + types/",
    hint: "Standard Next.js App Router structure for Frontend-Only projects.",
  },
  {
    value: "fullstack-split",
    label: "Full-Stack Frontend + Backend Split",
    tree: "frontend/feature/{...} + backend/src/{config, middleware, models, types, services, routes, server.ts}",
    hint: "Dedicated frontend and Express backend architecture from your rulebook.",
  },
];

export const MAX_LINES_OPTIONS: {
  value: CustomMaxLinesOption;
  label: string;
}[] = [
  { value: 250, label: "Max 250 lines" },
  { value: 300, label: "Max 300 lines" },
  { value: 350, label: "Max 350 lines" },
];

export const CLEAN_CODE_RULE_OPTIONS: {
  id: CustomCleanCodeRuleId;
  label: string;
  promptRule: string;
}[] = [
  {
    id: "zero-dead-code",
    label: "Zero Dead Code & No console.log",
    promptRule:
      "Zero dead code, zero unused imports/variables, zero commented-out code, and zero `console.log`. Never hardcode env variables.",
  },
  {
    id: "strict-no-any",
    label: "Strict TypeScript (No any)",
    promptRule:
      "Strict TypeScript (`strict: true`, NO `any`); maintain centralized `types/` with domain-separated files and barrel exports.",
  },
  {
    id: "library-priority",
    label: "UI Library & Next.js Built-ins First",
    promptRule:
      "Strictly prioritize installed UI library components (shadcn/daisyUI) and Next.js built-ins (Image, Link, Metadata, Server Actions) over custom raw JS/TS.",
  },
  {
    id: "no-auto-git-build",
    label: "Block Autonomous git / dev / build",
    promptRule:
      "NEVER run `git commit`, `git push`, `pnpm dev`, `pnpm build`, or `pnpm start` autonomously. Always pause and ask the user.",
  },
];
