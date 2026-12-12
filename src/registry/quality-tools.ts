import type { LinterId } from "@/types";

export const LINTER_OPTIONS: {
  id: LinterId;
  label: string;
  hint: string;
  recommended?: boolean;
}[] = [
  {
    id: "biome",
    label: "Biome",
    hint: "Fast all-in-one Rust linter + formatter",
    recommended: true,
  },
  {
    id: "eslint",
    label: "ESLint",
    hint: "Traditional JS/TS linter with framework rules",
  },
  {
    id: "none",
    label: "None",
    hint: "Skip linter installation",
  },
];
