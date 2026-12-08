import { CLEAN_CODE_RULE_OPTIONS } from "@/data/customize-quality-options";
import type {
  CustomizeSelections,
  DirectAgentsFile,
  FeaturePromptItem,
} from "@/types";
import {
  describeDbLabel,
  hasPkg,
  hasServerCapability,
  hasSplitBackend,
  sanitizeProjectName,
} from "./customize-helpers";

function formatProjectContext(selections: CustomizeSelections): string[] {
  const lines: string[] = [];
  if (selections.appPurpose.trim()) {
    lines.push(`- **Purpose:** ${selections.appPurpose.trim()}`);
  }
  if (selections.coreModules.trim()) {
    lines.push(`- **Core Modules:** ${selections.coreModules.trim()}`);
  }
  return lines;
}

function buildRuleBullets(selections: CustomizeSelections): string[] {
  const pm = selections.packageManager;
  const bullets = [
    "- Every `page.tsx` MUST be a Server Component (<15 lines) exporting `metadata` and delegating UI to `*Client.tsx`.",
    "- Every route MUST include `loading.tsx` and `error.tsx`.",
    `- Keep files under ${selections.maxFileLines} lines; extract typed helpers and sub-components early.`,
    "- Shared TypeScript types MUST live in `types/` with a barrel `index.ts`.",
  ];

  for (const rule of CLEAN_CODE_RULE_OPTIONS) {
    if (selections.cleanCodeRules.includes(rule.id)) {
      const text =
        rule.id === "no-auto-git-build"
          ? `NEVER run \`git commit\`, \`git push\`, \`${pm} dev\`, \`${pm} build\`, or \`${pm} start\` autonomously.`
          : rule.promptRule;
      bullets.push(`- ${text}`);
    }
  }
  return bullets;
}

export function buildDirectAgentsFiles(
  selections: CustomizeSelections,
  stackLabels: string[],
): DirectAgentsFile[] {
  const slug = sanitizeProjectName(selections.projectName);
  const pm = selections.packageManager;
  const uiName = selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI";
  const dbLabel = describeDbLabel(selections);
  const contextLines = formatProjectContext(selections);
  const ruleBullets = buildRuleBullets(selections);
  const splitBackend = hasSplitBackend(selections);
  const hasSecurity = hasPkg(selections, "backend-security");

  if (!splitBackend) {
    const content = [
      `# AGENTS.md — ${slug}`,
      "",
      ...(contextLines.length > 0
        ? ["## Project Context", ...contextLines, ""]
        : []),
      "## Tech Stack",
      `- **Stack:** ${stackLabels.join(", ")}`,
      `- **Package Manager:** \`${pm}\` · **Primary UI:** ${uiName}`,
      `- **Deploy Target:** ${selections.deployTarget === "docker-vps" ? "Docker / VPS (`output: standalone`)" : "Vercel"}`,
      "",
      "## Architecture & Code Rules",
      "- Pattern: `feature/{page.tsx, loading.tsx, error.tsx, FeatureClient.tsx, components/{index.ts, PartA.tsx}}`.",
      ...ruleBullets,
      ...(selections.backend === "nextjs-fullstack"
        ? [
            `- Server logic lives in Route Handlers (\`src/app/api/\`) and validated Server Actions with Zod${dbLabel ? ` (${dbLabel})` : ""}.`,
            ...(selections.auth === "better-auth"
              ? [
                  "- Enforce Better Auth session checks before every protected mutation.",
                ]
              : []),
          ]
        : []),
    ].join("\n");

    return [{ id: "agents-main", filename: "AGENTS.md", content }];
  }

  const frontendContent = [
    `# FRONTEND_AGENTS.md — ${slug}/frontend`,
    "",
    ...(contextLines.length > 0
      ? ["## Project Context", ...contextLines, ""]
      : []),
    "## Stack & Architecture",
    `- **Package Manager:** \`${pm}\` · **Primary UI:** ${uiName}`,
    "- Pattern: `src/app/feature/{page.tsx, loading.tsx, error.tsx, FeatureClient.tsx, components/index.ts}`.",
    `- Prioritize ${uiName} components and Next.js built-ins (\`Image\`, \`Link\`, \`Metadata\`).`,
    "- Use `NEXT_PUBLIC_` only for browser-safe env keys (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).",
    "",
    "## Rules",
    ...ruleBullets,
  ].join("\n");

  const backendContent = [
    `# BACKEND_AGENTS.md — ${slug}/backend`,
    "",
    "## Stack & Structure",
    `- **Runtime:** Node.js + Express + Strict TypeScript (\`strict: true\`, \`rootDir: "src"\`, \`outDir: "dist"\`, \`${pm}\`).`,
    ...(dbLabel ? [`- **Database:** ${dbLabel}`] : []),
    "- Structure: `src/{config/{env.ts, db.ts}, middleware/, models/, types/, services/, routes/, server.ts}`.",
    "",
    "## Security & API Rules",
    `- Validate startup env vars with Zod and run with \`--env-file=.env\` (${pm === "bun" ? "`bun --watch --env-file=.env src/server.ts`" : "`pnpm tsx watch --env-file=.env src/server.ts`"}).`,
    hasSecurity
      ? "- Enforce `helmet`, `cors` (restricted to `CLIENT_URL`), `express-rate-limit`, global error handler, and Pino logging."
      : "- Enforce global error middleware (`{ success: false, message }`) and Zod request validation.",
    selections.auth === "better-auth"
      ? "- Protect private endpoints using `auth.middleware.ts` (Better Auth + JWT + RBAC)."
      : "- Omit auth middleware; apply strict input validation on all public endpoints.",
    ...(selections.payments.length > 0
      ? [
          `- Verify all ${selections.payments.join(" & ")} prices, webhooks, and IPN signatures strictly on the backend.`,
        ]
      : []),
    ...(selections.deployTarget === "docker-vps"
      ? [
          "- Expose `/api/health` and build multi-stage Docker image compiling `dist/server.js`.",
        ]
      : []),
    ...ruleBullets.slice(2),
  ].join("\n");

  return [
    {
      id: "agents-frontend",
      filename: "FRONTEND_AGENTS.md",
      content: frontendContent,
    },
    {
      id: "agents-backend",
      filename: "BACKEND_AGENTS.md",
      content: backendContent,
    },
  ];
}

export function buildFeaturePrompts(
  selections: CustomizeSelections,
  stackLabels: string[],
): FeaturePromptItem[] {
  const pm = selections.packageManager;
  const serverActive = hasServerCapability(selections);
  const splitBackend = hasSplitBackend(selections);
  const dbLabel = describeDbLabel(selections);
  const purposeNote = selections.appPurpose.trim()
    ? ` for **${selections.appPurpose.trim()}**`
    : "";
  const modulesNote = selections.coreModules.trim()
    ? ` covering modules: ${selections.coreModules.trim()}`
    : "";

  const prompts: FeaturePromptItem[] = [];

  if (serverActive) {
    prompts.push({
      id: "crud-api",
      label: "CRUD & Validation",
      description: "Models, Zod schemas & REST/Action endpoints",
      filename: "prompt-crud-api.md",
      content: [
        `Implement the core domain schema and CRUD endpoints${purposeNote}${modulesNote}.`,
        "",
        "### Requirements",
        `- Architecture: ${splitBackend ? "Express backend (`backend/src/{models,services,routes}`)" : "Next.js Route Handlers (`src/app/api/`) + Server Actions"}.`,
        `- Database: ${dbLabel ?? "In-memory / JSON store (no DB configured)"} with strict TypeScript types.`,
        "- Validate every request body and query param with Zod and return `{ success, data, message }`.",
        "- Wire frontend UI with typed hooks/forms and loading/error boundaries.",
      ].join("\n"),
    });
  }

  if (selections.auth === "better-auth") {
    prompts.push({
      id: "auth-rbac",
      label: "Auth & RBAC",
      description: "Better Auth session, JWT & protected routes",
      filename: "prompt-auth-rbac.md",
      content: [
        `Wire authentication and role-based access control${purposeNote} using **Better Auth + JWT**.`,
        "",
        "### Requirements",
        `- Configure Better Auth with \`BETTER_AUTH_SECRET\` and \`BETTER_AUTH_URL\`${dbLabel ? ` connected to ${dbLabel}` : ""}.`,
        "- Build Sign In, Sign Up, and Session Guard components using the selected UI library.",
        splitBackend
          ? "- Enforce `auth.middleware.ts` on protected Express routes and verify roles on the server."
          : "- Guard Server Actions, Route Handlers, and protected App Router layouts on the server.",
        "- Never expose tokens in `console.log` or client-only secrets.",
      ].join("\n"),
    });
  }

  if (selections.payments.length > 0) {
    prompts.push({
      id: "payments",
      label: "Payment Webhooks",
      description: `${selections.payments.join(" & ")} checkout & verification`,
      filename: "prompt-payments.md",
      content: [
        `Implement server-verified checkout and webhook/IPN handlers for **${selections.payments.join(" & ")}**${purposeNote}.`,
        "",
        "### Security Rules",
        "- Compute totals strictly on the server from verified database records (NEVER trust client prices).",
        "- Verify webhook signatures (`STRIPE_WEBHOOK_SECRET`) and SSLCommerz IPN validation before updating order status.",
        selections.payments.includes("sslcommerz")
          ? "- Include `sslcommerz-lts.d.ts` ambient declaration for strict TypeScript."
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  prompts.push({
    id: "pre-deploy",
    label: "Pre-Deploy Audit",
    description: "Strict TS, Biome, security & deploy check",
    filename: "prompt-pre-deploy.md",
    content: [
      `Perform a pre-deployment audit${purposeNote} targeting **${selections.deployTarget === "docker-vps" ? "Docker / VPS" : "Vercel"}**.`,
      "",
      "### Checklist",
      `- Stack: ${stackLabels.join(", ")}`,
      `- Verify \`${pm} lint\` (Biome) and \`${pm === "bun" ? "bunx" : "pnpm exec"} tsc --noEmit\` pass with 0 errors and 0 \`any\` types.`,
      "- Audit `.env.example` vs code usage so zero secrets are hardcoded or accidentally prefixed with `NEXT_PUBLIC_`.",
      selections.deployTarget === "docker-vps"
        ? "- Verify `Dockerfile`, healthcheck route, graceful shutdown, and production `CLIENT_URL` CORS origin."
        : "- Verify Next.js server/client boundaries, metadata exports, `loading.tsx`, and `error.tsx` coverage.",
      "- Report findings only; pause before running build, commit, or push commands.",
    ].join("\n"),
  });

  return prompts;
}
