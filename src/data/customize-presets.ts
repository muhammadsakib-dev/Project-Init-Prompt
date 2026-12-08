import type { CustomizeSelections } from "@/types";

export interface CustomizePreset {
  id: string;
  order: string;
  label: string;
  summary: string;
  whenToUse: string;
  selections: CustomizeSelections;
}

const SHARED_CONTEXT = {
  packageManager: "pnpm" as const,
  deployTarget: "vercel" as const,
  appPurpose: "",
  coreModules: "",
};

export const CUSTOMIZE_PRESETS: CustomizePreset[] = [
  {
    id: "fullstack-no-auth",
    order: "01",
    label: "Full-Stack",
    summary: "Express · MongoDB",
    whenToUse:
      "Frontend + Express + MongoDB for public directories, polls, or open portals.",
    selections: {
      ...SHARED_CONTEXT,
      projectName: "my-fullstack-app",
      backend: "express-ts",
      uiLibrary: "shadcn",
      database: "mongodb-mongoose",
      auth: "none",
      payments: [],
      fileStructure: "fullstack-split",
      maxFileLines: 300,
      cleanCodeRules: [
        "zero-dead-code",
        "strict-no-any",
        "library-priority",
        "no-auto-git-build",
      ],
      packages: [
        "lucide",
        "motion",
        "rhf-zod",
        "tanstack-query",
        "cloudinary",
        "backend-security",
      ],
    },
  },
  {
    id: "local-dashboard",
    order: "02",
    label: "Local Dashboard",
    summary: "Charts · Local State",
    whenToUse:
      "Client-side tools, LocalStorage trackers, or public-API analytics dashboards.",
    selections: {
      ...SHARED_CONTEXT,
      projectName: "my-local-dashboard",
      backend: "none",
      uiLibrary: "shadcn",
      database: "none",
      auth: "none",
      payments: [],
      fileStructure: "feature-based",
      maxFileLines: 300,
      cleanCodeRules: [
        "zero-dead-code",
        "strict-no-any",
        "library-priority",
        "no-auto-git-build",
      ],
      packages: [
        "lucide",
        "motion",
        "recharts",
        "rhf-zod",
        "zustand",
        "tanstack-query",
      ],
    },
  },
  {
    id: "fullstack-auth",
    order: "03",
    label: "Full-Stack + Auth",
    summary: "Express · Better Auth",
    whenToUse:
      "SaaS, CRM, or admin panels with Better Auth, JWT, MongoDB, and email.",
    selections: {
      ...SHARED_CONTEXT,
      projectName: "my-saas-app",
      backend: "express-ts",
      uiLibrary: "shadcn",
      database: "mongodb-mongoose",
      auth: "better-auth",
      payments: [],
      fileStructure: "fullstack-split",
      maxFileLines: 300,
      cleanCodeRules: [
        "zero-dead-code",
        "strict-no-any",
        "library-priority",
        "no-auto-git-build",
      ],
      packages: [
        "lucide",
        "motion",
        "recharts",
        "rhf-zod",
        "zustand",
        "tanstack-query",
        "cloudinary",
        "resend",
        "backend-security",
      ],
    },
  },
  {
    id: "ecommerce-saas",
    order: "04",
    label: "E-Commerce / SaaS",
    summary: "Auth · Stripe · SSLCommerz",
    whenToUse:
      "Full stack with auth, dashboards, and SSLCommerz + Stripe payments.",
    selections: {
      ...SHARED_CONTEXT,
      projectName: "my-ecommerce-saas",
      backend: "express-ts",
      uiLibrary: "shadcn",
      database: "mongodb-mongoose",
      auth: "better-auth",
      payments: ["sslcommerz", "stripe"],
      fileStructure: "fullstack-split",
      maxFileLines: 300,
      cleanCodeRules: [
        "zero-dead-code",
        "strict-no-any",
        "library-priority",
        "no-auto-git-build",
      ],
      packages: [
        "lucide",
        "motion",
        "recharts",
        "rhf-zod",
        "zustand",
        "tanstack-query",
        "cloudinary",
        "resend",
        "backend-security",
      ],
    },
  },
  {
    id: "static-landing",
    order: "05",
    label: "Static / Landing",
    summary: "Next.js · Motion",
    whenToUse:
      "Portfolios, agency websites, or product launch pages without backend or auth.",
    selections: {
      ...SHARED_CONTEXT,
      projectName: "my-landing-page",
      backend: "none",
      uiLibrary: "shadcn",
      database: "none",
      auth: "none",
      payments: [],
      fileStructure: "feature-based",
      maxFileLines: 300,
      cleanCodeRules: [
        "zero-dead-code",
        "strict-no-any",
        "library-priority",
        "no-auto-git-build",
      ],
      packages: ["lucide", "motion"],
    },
  },
];

function sortedEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

export function findMatchingPresetId(
  selections: CustomizeSelections,
): string | null {
  for (const preset of CUSTOMIZE_PRESETS) {
    const p = preset.selections;
    if (
      p.backend === selections.backend &&
      p.database === selections.database &&
      p.auth === selections.auth &&
      sortedEqual(p.payments, selections.payments) &&
      sortedEqual(p.packages, selections.packages)
    ) {
      return preset.id;
    }
  }
  return null;
}
