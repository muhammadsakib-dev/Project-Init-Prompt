import {
  CLEAN_CODE_RULE_OPTIONS,
  FILE_STRUCTURE_OPTIONS,
} from "@/data/customize-quality-options";
import type { CustomizeSelections } from "@/types";
import { hasBackend, hasPkg, sanitizeProjectName } from "./customize-helpers";

function getStructureDescription(selections: CustomizeSelections): string {
  const effective = hasBackend(selections)
    ? "fullstack-split"
    : selections.fileStructure;
  const found = FILE_STRUCTURE_OPTIONS.find((item) => item.value === effective);
  return found
    ? `${found.label} (\`${found.tree}\`)`
    : "Frontend Feature Pattern";
}

function getCleanCodeBullets(selections: CustomizeSelections): string[] {
  const bullets: string[] = [
    `- Every \`page.tsx\` MUST be a Server Component (~15 lines max) exporting SEO \`metadata\` and delegating interactive UI to \`*Client.tsx\`.`,
    "- Every route MUST have `loading.tsx` and `error.tsx`.",
    `- Max ${selections.maxFileLines} lines per file; split larger files into typed sub-components.`,
  ];

  for (const rule of CLEAN_CODE_RULE_OPTIONS) {
    if (selections.cleanCodeRules.includes(rule.id)) {
      bullets.push(`- ${rule.promptRule}`);
    }
  }
  return bullets;
}

export function buildCustomizeInitPrompt(
  selections: CustomizeSelections,
  stackLabels: string[],
): string {
  const backendActive = hasBackend(selections);
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;
  const projectName = sanitizeProjectName(selections.projectName);
  const uiName = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";

  const fePkgList = [
    hasPkg(selections, "lucide") ? "`lucide-react`" : null,
    hasPkg(selections, "motion") ? "`motion`" : null,
    hasPkg(selections, "recharts") ? "`recharts`" : null,
    hasPkg(selections, "zustand") ? "`zustand`" : null,
    hasPkg(selections, "rhf-zod")
      ? "`react-hook-form`, `zod`, `@hookform/resolvers`"
      : null,
    hasPkg(selections, "tanstack-query") ? "`@tanstack/react-query`" : null,
    hasAuth ? "`better-auth`" : null,
    !backendActive && hasPkg(selections, "resend") ? "`resend`" : null,
  ].filter(Boolean);

  const lines: string[] = [
    backendActive
      ? `Initialize a **Full-Stack Web Application${hasAuth ? " WITH Auth" : " WITHOUT Auth"}${hasPayment ? " & Payment Integration" : ""}** in the current directory with two separate folders: \`frontend/\` and \`backend/\`, using \`pnpm\`.`
      : `Initialize a new **Frontend-Only Next.js Application** (\`${projectName}\`) in the current directory using \`pnpm\`.`,
    "",
    `### ${backendActive ? "A. Frontend Setup (`frontend/`):" : "Setup Tasks:"}`,
    "1. Create a Next.js app (App Router, TypeScript, Tailwind CSS, --biome) using `pnpm create next-app`.",
  ];

  if (fePkgList.length > 0) {
    lines.push(`2. Install dependencies: ${fePkgList.join(", ")}.`);
  }
  lines.push(
    `${fePkgList.length > 0 ? "3" : "2"}. Set up **${uiName}** as the primary UI library.`,
    `${fePkgList.length > 0 ? "4" : "3"}. Scaffold \`types/${hasAuth ? (hasPayment ? "{index.ts, auth.types.ts, user.types.ts, product.types.ts, order.types.ts}" : "{index.ts, auth.types.ts, user.types.ts}") : "index.ts"}\` and feature folders (\`page.tsx\` Server Component with \`metadata\`, <15 lines, \`loading.tsx\`, \`error.tsx\`, \`*Client.tsx\`, \`components/index.ts\`).`,
  );

  if (backendActive) {
    const beDeps = [
      "`express`",
      hasPkg(selections, "backend-security")
        ? "`cors`, `helmet`, `express-rate-limit`, `pino`"
        : null,
      selections.database === "mongodb-mongoose" ? "`mongoose`" : null,
      "`zod`",
      hasAuth ? "`better-auth`" : null,
      hasPkg(selections, "cloudinary") ? "`cloudinary`" : null,
      hasPkg(selections, "resend") ? "`resend`" : null,
      selections.payments.includes("sslcommerz") ? "`sslcommerz-lts`" : null,
      selections.payments.includes("stripe") ? "`stripe`" : null,
    ].filter(Boolean);

    lines.push(
      "",
      "### B. Backend Setup (`backend/`):",
      '1. Initialize with `pnpm init` and set up strict TypeScript (`tsconfig.json` with `strict: true`, `"rootDir": "src"`, `"outDir": "dist"`, no `any`) and `@biomejs/biome`.',
      `2. Install production deps: ${beDeps.join(", ")}.`,
      "3. Install dev deps: `typescript`, `tsx`, `@types/node`, `@types/express`, `@types/cors`, `pino-pretty`, `@biomejs/biome`.",
      "4. Create the exact directory structure under `backend/src/`:",
      `   - \`config/{env.ts${selections.database === "mongodb-mongoose" ? ", db.ts" : ""}}\` (Zod-validated env${hasPayment ? " including payment gateway keys" : ""})`,
      `   - \`middleware/{${hasAuth ? "auth.middleware.ts, " : ""}error.middleware.ts, validate.middleware.ts}\`${hasAuth ? " (Better Auth + JWT plugin)" : " (NO auth middleware)"}`,
      `   - \`models/\`, \`types/${hasAuth ? "{index.ts, auth.types.ts, user.types.ts}" : "index.ts"}\``,
      "   - `services/{index.ts, helper.ts, create/, read/, update/, delete/}`",
      `   - \`routes/{index.ts, get/, post/, put/, patch/, delete/}\`${hasPayment ? " (include dedicated webhook/IPN route placeholder)" : ""}`,
      "   - `server.ts`",
      "5. Create `.env.example` in both `frontend/` and `backend/` without hardcoding secrets.",
    );
  } else if (hasPkg(selections, "resend")) {
    lines.push(
      `${fePkgList.length > 0 ? "5" : "4"}. Create a \`.env.example\` file for Resend.`,
    );
  }

  lines.push(
    "",
    `Selected Stack Summary: ${stackLabels.join(", ")}`,
    "",
    "### Strict Boundaries:",
    ...getCleanCodeBullets(selections),
    "- Stop after scaffolding and notify me so I can review and run commands manually.",
  );

  return lines.join("\n");
}

export function buildCustomizeMetaPrompt(
  selections: CustomizeSelections,
  stackLabels: string[],
): string {
  const backendActive = hasBackend(selections);
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;
  const uiName = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";

  const lines: string[] = [
    "# Role & Objective",
    `Act as a Principal ${backendActive ? "Full-Stack" : "Frontend"} Architect. Synthesize the rules and tech stack below into ${backendActive ? "TWO separate, crystal-clear rulebook files: `FRONTEND_AGENTS.md` and `BACKEND_AGENTS.md`" : "a clean, actionable `AGENTS.md` file"}.`,
    "",
    "# Approved Tech Stack (STRICT)",
    `- **Selected Stack:** ${stackLabels.join(", ")}`,
    `- **Primary UI Library:** ${uiName}`,
    `- **Architecture Pattern:** ${getStructureDescription(selections)}`,
    "",
    "# Mandatory Rules to Include",
    `## ${backendActive ? "Shared Boundaries" : "AI Operational & Code Quality Boundaries"}`,
    ...getCleanCodeBullets(selections),
  ];

  if (hasPayment) {
    lines.push(
      `- **Payment Integrity (${selections.payments.join(" & ")}):** NEVER trust client-side prices or payment statuses. All calculations, IPN/Webhook signature verifications, and order confirmations MUST happen strictly on the backend.`,
    );
  }

  if (backendActive) {
    lines.push(
      "",
      "## Frontend Rules (`FRONTEND_AGENTS.md`)",
      `- Prioritize ${uiName} components and Next.js built-ins.`,
      "- Feature Pattern: `feature/{page.tsx, loading.tsx, error.tsx, FeatureClient.tsx, components/{index.ts, PartA.tsx}}`.",
      "",
      "## Backend Rules (`BACKEND_AGENTS.md`)",
      '- Strict TypeScript (`strict: true`, NO `any`, `"rootDir": "src"`, `"outDir": "dist"`).',
      "- Validate all env vars at startup with Zod (`config/env.ts`) and run with `--env-file=.env` (`pnpm tsx watch --env-file=.env src/server.ts` / `node --env-file=.env dist/server.js`).",
      "- Enforce `helmet`, `cors`, `express-rate-limit`, global error middleware (`{ success: false, message, error? }`), standardized responses (`{ success: true, data?, message? }`), and Pino structured logging.",
      hasAuth
        ? "- Enforce Auth & RBAC via `auth.middleware.ts` using Better Auth + JWT plugin."
        : "- Omit `auth.middleware.ts` and enforce strict rate limiting on public endpoints.",
      "- Exact Structure: `backend/src/` -> `config/{env.ts, db.ts}`, `middleware/`, `models/`, `types/`, `services/{index.ts, helper.ts, create/, read/, update/, delete/}`, `routes/{index.ts, get/, post/, put/, patch/, delete/}`, `server.ts`.",
    );
  } else {
    lines.push(
      "",
      "## Mandatory Feature Structure",
      "- `feature/` -> `page.tsx`, `loading.tsx`, `error.tsx`, `FeatureClient.tsx`, `components/{index.ts, PartA.tsx, ...}`",
    );
  }

  lines.push(
    "",
    "# Output Format",
    `Output ONLY the ready-to-save ${backendActive ? "`FRONTEND_AGENTS.md` and `BACKEND_AGENTS.md` clearly separated" : "`AGENTS.md`"}, using authoritative imperative language ("MUST", "NEVER", "STRICTLY").`,
  );

  return lines.join("\n");
}
