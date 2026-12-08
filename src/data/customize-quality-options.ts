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
    hint: "App Router feature folders + types/",
  },
  {
    value: "fullstack-split",
    label: "Full-Stack Split",
    tree: "frontend/feature/{...} + backend/src/{config, middleware, models, types, services, routes, server.ts}",
    hint: "Separate frontend/ & backend/ apps",
  },
];

export const MAX_LINES_OPTIONS: {
  value: CustomMaxLinesOption;
  label: string;
}[] = [
  { value: 250, label: "250 lines" },
  { value: 300, label: "300 lines" },
  { value: 350, label: "350 lines" },
];

export const CLEAN_CODE_RULE_OPTIONS: {
  id: CustomCleanCodeRuleId;
  label: string;
  shortHint: string;
  promptRule: string;
}[] = [
  {
    id: "zero-dead-code",
    label: "Zero Dead Code",
    shortHint: "No unused imports or console.log",
    promptRule:
      "Zero dead code, zero unused imports/variables, zero commented-out code, and zero `console.log`. Never hardcode env variables.",
  },
  {
    id: "strict-no-any",
    label: "Strict TypeScript",
    shortHint: "No any + centralized types/",
    promptRule:
      "Strict TypeScript (`strict: true`, NO `any`); maintain centralized `types/` with domain-separated files and barrel exports.",
  },
  {
    id: "library-priority",
    label: "UI Library First",
    shortHint: "Prefer installed UI & Next built-ins",
    promptRule:
      "Strictly prioritize installed UI library components (shadcn/daisyUI) and Next.js built-ins (Image, Link, Metadata, Server Actions) over custom raw JS/TS.",
  },
  {
    id: "no-auto-git-build",
    label: "Guard Git & Build",
    shortHint: "Never auto-run commit, dev, or build",
    promptRule:
      "NEVER run `git commit`, `git push`, `pnpm dev`, `pnpm build`, or `pnpm start` autonomously. Always pause and ask the user.",
  },
];
