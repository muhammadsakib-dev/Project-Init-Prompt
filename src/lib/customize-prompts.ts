import {
  CLEAN_CODE_RULE_OPTIONS,
  FILE_STRUCTURE_OPTIONS,
} from "@/data/customize-quality-options";
import type { CustomizeSelections } from "@/types";
import {
  describeDbLabel,
  hasPkg,
  hasSplitBackend,
  sanitizeProjectName,
} from "./customize-helpers";

function getStructureDescription(selections: CustomizeSelections): string {
  const effective = hasSplitBackend(selections)
    ? "fullstack-split"
    : selections.fileStructure;
  const found = FILE_STRUCTURE_OPTIONS.find((item) => item.value === effective);
  return found
    ? `${found.label} (\`${found.tree}\`)`
    : "Frontend Feature Pattern";
}

function getCleanCodeBullets(selections: CustomizeSelections): string[] {
  const pm = selections.packageManager;
  const bullets: string[] = [
    `- Every \`page.tsx\` MUST be a Server Component (~15 lines max) exporting SEO \`metadata\` and delegating interactive UI to \`*Client.tsx\`.`,
    "- Every route MUST have `loading.tsx` and `error.tsx`.",
    `- Max ${selections.maxFileLines} lines per file; split larger files into typed sub-components.`,
  ];

  for (const rule of CLEAN_CODE_RULE_OPTIONS) {
    if (selections.cleanCodeRules.includes(rule.id)) {
      const ruleText =
        rule.id === "no-auto-git-build"
          ? `NEVER run \`git commit\`, \`git push\`, \`${pm} dev\`, \`${pm} build\`, or \`${pm} start\` autonomously. Always pause and ask the user.`
          : rule.promptRule;
      bullets.push(`- ${ruleText}`);
    }
  }
  return bullets;
}

export function buildCustomizeInitPrompt(
  selections: CustomizeSelections,
  stackLabels: string[],
): string {
  const splitBackend = hasSplitBackend(selections);
  const nextFullStack = selections.backend === "nextjs-fullstack";
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;
  const hasSecurity = hasPkg(selections, "backend-security");
  const pm = selections.packageManager;
  const execCmd = pm === "bun" ? "bunx" : "pnpm exec";
  const projectName = sanitizeProjectName(selections.projectName);
  const uiName = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";
  const dbLabel = describeDbLabel(selections);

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
    !splitBackend && hasPkg(selections, "resend") ? "`resend`" : null,
    nextFullStack && selections.database === "mongodb-mongoose"
      ? "`mongoose`"
      : null,
    nextFullStack && selections.database === "postgres-drizzle"
      ? "`drizzle-orm`, `postgres`"
      : null,
    nextFullStack && selections.database === "postgres-prisma"
      ? "`@prisma/client`"
      : null,
    nextFullStack && hasPkg(selections, "cloudinary") ? "`cloudinary`" : null,
    nextFullStack && selections.payments.includes("sslcommerz")
      ? "`sslcommerz-lts`"
      : null,
    nextFullStack && selections.payments.includes("stripe") ? "`stripe`" : null,
  ].filter(Boolean);

  const feTypesPreview = hasAuth
    ? hasPayment
      ? "src/types/{index,auth,user,product,order}.ts"
      : "src/types/{index,auth,user}.ts"
    : "src/types/index.ts";

  const intro = splitBackend
    ? `Initialize a **Full-Stack Web Application${hasAuth ? " WITH Auth" : " WITHOUT Auth"}${hasPayment ? " & Payment Integration" : ""}** in the current directory with \`frontend/\` and \`backend/\` using \`${pm}\`.`
    : nextFullStack
      ? `Initialize a **Next.js Full-Stack Application** (\`${projectName}\`) with Route Handlers & Server Actions${dbLabel ? ` + ${dbLabel}` : ""} using \`${pm}\`.`
      : `Initialize a new **Frontend-Only Next.js Application** (\`${projectName}\`) in the current directory using \`${pm}\`.`;

  const lines: string[] = [intro];

  if (selections.appPurpose.trim() || selections.coreModules.trim()) {
    lines.push("", "### Project Brief:");
    if (selections.appPurpose.trim()) {
      lines.push(`- **Purpose:** ${selections.appPurpose.trim()}`);
    }
    if (selections.coreModules.trim()) {
      lines.push(`- **Core Modules:** ${selections.coreModules.trim()}`);
    }
  }

  lines.push(
    "",
    `### ${splitBackend ? "A. Frontend Setup (`frontend/`):" : "Setup Tasks:"}`,
    `1. Create a Next.js app (App Router, TypeScript, Tailwind CSS, \`--src-dir\`, \`--biome\`) using \`${pm} create next-app\`.`,
  );

  if (fePkgList.length > 0) {
    lines.push(`2. Install dependencies: ${fePkgList.join(", ")}.`);
  }
  lines.push(
    `${fePkgList.length > 0 ? "3" : "2"}. Set up **${uiName}** as the primary UI library${selections.uiLibrary === "daisyui" ? ' (`@plugin "daisyui";` in `globals.css`)' : " (Base UI preset)"}.`,
    `${fePkgList.length > 0 ? "4" : "3"}. Scaffold \`${feTypesPreview}\` and feature folders (\`page.tsx\` Server Component with \`metadata\`, <15 lines, \`loading.tsx\`, \`error.tsx\`, \`*Client.tsx\`, \`components/index.ts\`).`,
  );

  if (nextFullStack) {
    lines.push(
      `${fePkgList.length > 0 ? "5" : "4"}. Add \`src/lib/env.ts\` (Zod env validation)${dbLabel ? `, \`src/lib/db.ts\` (${dbLabel})` : ""}, \`src/app/api/health/route.ts\`, and \`.env.example\`.`,
    );
  }

  if (splitBackend) {
    const beDeps = [
      "`express`",
      hasSecurity ? "`cors`, `helmet`, `express-rate-limit`, `pino`" : null,
      selections.database === "mongodb-mongoose" ? "`mongoose`" : null,
      selections.database === "postgres-drizzle"
        ? "`drizzle-orm`, `postgres`"
        : null,
      selections.database === "postgres-prisma" ? "`@prisma/client`" : null,
      "`zod`",
      hasAuth ? "`better-auth`" : null,
      hasPkg(selections, "cloudinary") ? "`cloudinary`" : null,
      hasPkg(selections, "resend") ? "`resend`" : null,
      selections.payments.includes("sslcommerz") ? "`sslcommerz-lts`" : null,
      selections.payments.includes("stripe") ? "`stripe`" : null,
    ].filter(Boolean);

    const beDevDeps = [
      "`typescript`",
      "`tsx`",
      "`@types/node`",
      "`@types/express`",
      hasSecurity ? "`@types/cors`, `pino-pretty`" : null,
      selections.database === "postgres-drizzle" ? "`drizzle-kit`" : null,
      selections.database === "postgres-prisma" ? "`prisma`" : null,
      "`@biomejs/biome`",
    ].filter(Boolean);

    const beTypesPreview = hasAuth
      ? "types/{index,auth,user}.ts"
      : "types/index.ts";

    lines.push(
      "",
      "### B. Backend Setup (`backend/`):",
      `1. Initialize with \`${pm} init\`, \`${execCmd} tsc --init\` (\`strict: true\`, \`"rootDir": "src"\`, \`"outDir": "dist"\`, no \`any\`), and \`${execCmd} biome init\`.`,
      `2. Install production deps: ${beDeps.join(", ")}.`,
      `3. Install dev deps: ${beDevDeps.join(", ")}.`,
      "4. Create the exact directory structure under `backend/src/`:",
      `   - \`config/{env.ts${selections.database !== "none" ? ", db.ts" : ""}}\` (Zod-validated env${hasPayment ? " including payment gateway keys" : ""})`,
      `   - \`middleware/{${hasAuth ? "auth.middleware.ts, " : ""}error.middleware.ts, validate.middleware.ts}\`${hasAuth ? " (Better Auth + JWT plugin)" : " (NO auth middleware)"}`,
      `   - \`${selections.database === "mongodb-mongoose" ? "models/" : "db/"}\`, \`${beTypesPreview}\`${selections.payments.includes("sslcommerz") ? " (include `sslcommerz-lts.d.ts` declaration for strict TS)" : ""}`,
      "   - `services/{index.ts, helper.ts, create/, read/, update/, delete/}`",
      `   - \`routes/{index.ts, get/, post/, put/, patch/, delete/${hasPayment ? ", webhook/" : ""}}\``,
      "   - `server.ts`",
      "5. Create `.env.example` in both `frontend/` and `backend/` without hardcoding secrets.",
    );
  } else if (!nextFullStack && hasPkg(selections, "resend")) {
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
  const splitBackend = hasSplitBackend(selections);
  const nextFullStack = selections.backend === "nextjs-fullstack";
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;
  const hasSecurity = hasPkg(selections, "backend-security");
  const pm = selections.packageManager;
  const uiName = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";
  const dbLabel = describeDbLabel(selections);

  const lines: string[] = [
    "# Role & Objective",
    `Act as a Principal ${splitBackend || nextFullStack ? "Full-Stack" : "Frontend"} Architect. Synthesize the rules and tech stack below into ${splitBackend ? "TWO separate, crystal-clear rulebook files: `FRONTEND_AGENTS.md` and `BACKEND_AGENTS.md`" : "a clean, actionable `AGENTS.md` file"}.`,
    "",
    "# Approved Tech Stack (STRICT)",
    `- **Selected Stack:** ${stackLabels.join(", ")}`,
    `- **Package Manager:** \`${pm}\` · **Primary UI Library:** ${uiName}`,
    `- **Architecture Pattern:** ${getStructureDescription(selections)}`,
    `- **Deploy Target:** ${selections.deployTarget === "docker-vps" ? "Docker / VPS" : "Vercel"}`,
    ...(selections.appPurpose.trim()
      ? [`- **Project Purpose:** ${selections.appPurpose.trim()}`]
      : []),
    ...(selections.coreModules.trim()
      ? [`- **Core Modules:** ${selections.coreModules.trim()}`]
      : []),
    "",
    "# Mandatory Rules to Include",
    `## ${splitBackend ? "Shared Boundaries" : "AI Operational & Code Quality Boundaries"}`,
    ...getCleanCodeBullets(selections),
  ];

  if (hasPayment) {
    lines.push(
      `- **Payment Integrity (${selections.payments.join(" & ")}):** NEVER trust client-side prices or payment statuses. All calculations, IPN/Webhook signature verifications, and order confirmations MUST happen strictly on the backend.`,
    );
  }

  if (splitBackend) {
    lines.push(
      "",
      "## Frontend Rules (`FRONTEND_AGENTS.md`)",
      `- Prioritize ${uiName} components and Next.js built-ins.`,
      "- Feature Pattern: `feature/{page.tsx, loading.tsx, error.tsx, FeatureClient.tsx, components/{index.ts, PartA.tsx}}`.",
      "",
      "## Backend Rules (`BACKEND_AGENTS.md`)",
      '- Strict TypeScript (`strict: true`, NO `any`, `"rootDir": "src"`, `"outDir": "dist"`).',
      ...(dbLabel ? [`- **Database:** ${dbLabel}`] : []),
      `- Validate all env vars at startup with Zod (\`config/env.ts\`) and run with \`--env-file=.env\` (${pm === "bun" ? "`bun --watch --env-file=.env src/server.ts`" : "`pnpm tsx watch --env-file=.env src/server.ts` / `node --env-file=.env dist/server.js`"}).`,
      hasSecurity
        ? "- Enforce `helmet`, `cors`, `express-rate-limit`, global error middleware (`{ success: false, message, error? }`), standardized responses (`{ success: true, data?, message? }`), and Pino structured logging."
        : "- Enforce global error middleware (`{ success: false, message, error? }`), Zod validation middleware, and standardized responses (`{ success: true, data?, message? }`).",
      hasAuth
        ? "- Enforce Auth & RBAC via `auth.middleware.ts` using Better Auth + JWT plugin."
        : "- Omit `auth.middleware.ts` and enforce validation on public endpoints.",
      "- Exact Structure: `backend/src/` -> `config/{env.ts, db.ts}`, `middleware/`, `models/`, `types/`, `services/{index.ts, helper.ts, create/, read/, update/, delete/}`, `routes/{index.ts, get/, post/, put/, patch/, delete/}`, `server.ts`.",
    );
  } else {
    lines.push(
      "",
      "## Mandatory Feature Structure",
      "- `feature/` -> `page.tsx`, `loading.tsx`, `error.tsx`, `FeatureClient.tsx`, `components/{index.ts, PartA.tsx, ...}`",
      ...(nextFullStack
        ? [
            `- Validate inputs with Zod in Route Handlers (\`src/app/api/\`) and Server Actions${dbLabel ? ` backed by ${dbLabel}` : ""}.`,
          ]
        : []),
    );
  }

  lines.push(
    "",
    "# Output Format",
    `Output ONLY the ready-to-save ${splitBackend ? "`FRONTEND_AGENTS.md` and `BACKEND_AGENTS.md` clearly separated" : "`AGENTS.md`"}, using authoritative imperative language ("MUST", "NEVER", "STRICTLY").`,
  );

  return lines.join("\n");
}
