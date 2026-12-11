import { getFrameworkMeta, resolveGoogleFont } from "@/registry";
import type { DirectAgentsFile, ProjectSetupConfig } from "@/types";

export function buildStackBadges(config: ProjectSetupConfig): string[] {
  const fw = getFrameworkMeta(config.framework);
  const badges: string[] = [
    fw.label,
    config.packageManager,
    config.language === "ts" ? "TypeScript" : "JavaScript",
    config.backend === "express-ts" ? "Express TS API" : "Frontend-Only",
    "Tailwind CSS",
  ];
  if (config.linter !== "none") {
    badges.push(config.linter === "biome" ? "Biome" : "ESLint");
  }
  if (config.uiLibrary !== "none") badges.push(config.uiLibrary);
  if (config.googleFont.enabled) {
    badges.push(`Font: ${resolveGoogleFont(config.googleFont).summaryLabel}`);
  }
  if (config.database === "mongodb-mongoose") badges.push("MongoDB");
  if (config.stateManagement !== "none") badges.push(config.stateManagement);
  if (config.dataFetching !== "none") badges.push(config.dataFetching);
  if (config.formManagement !== "none") badges.push(config.formManagement);
  if (config.schemaValidation !== "none") badges.push(config.schemaValidation);
  if (config.authEnabled) badges.push("Better Auth");
  if (config.paymentsEnabled && config.paymentProviders.length > 0) {
    badges.push(`Pay: ${config.paymentProviders.join(" + ")}`);
  }
  return badges;
}

function buildFrameworkRules(config: ProjectSetupConfig): string[] {
  if (config.framework === "nextjs") {
    const n = config.nextjs;
    return [
      "## Next.js Conventions",
      "- Preserve any `<!-- BEGIN:nextjs-agent-rules --> ... <!-- END:nextjs-agent-rules -->` block at the top of `AGENTS.md`.",
      `- Router: \`${n.router}\` with \`src/\` directory, \`@/*\` alias, Turbopack, React Compiler, and Biome enabled.`,
      ...(n.cacheComponents
        ? [
            "- Cache Components enabled: mark cacheable reads explicitly with `'use cache'` and set explicit revalidation boundaries.",
          ]
        : []),
      ...(n.router === "app"
        ? [
            "- Every `page.tsx` is a Server Component under ~15 lines exporting `metadata`; interactive UI goes in `*Client.tsx`.",
            "- Every route includes `loading.tsx` and `error.tsx` boundaries.",
            "- Keep feature folders tidy: `page.tsx`, `loading.tsx`, `error.tsx`, `FeatureClient.tsx`, `components/index.ts`.",
            "- Never import database models, secrets, or server-only SDKs into Client Components.",
          ]
        : []),
    ];
  }

  return [
    "## React (Vite) Conventions",
    `- Routing: \`${config.reactVite.router}\` · Compiler: ${config.reactVite.swc ? "SWC" : "Babel"}.`,
    "- Keep page views thin; colocate feature components, hooks, and helpers inside `src/features/`.",
    "- Never embed backend secrets or private keys in `VITE_*` client environment variables.",
  ];
}

function buildStackCleanRules(config: ProjectSetupConfig): string[] {
  const rules: string[] = [];

  if (config.uiLibrary === "shadcn-ui") {
    rules.push(
      `- **UI (shadcn/ui)**: Reuse \`${config.shadcn.componentsDir}/ui\` primitives (\`${config.shadcn.base}-${config.shadcn.style}\`, icons: \`${config.shadcn.iconLibrary}\`) instead of raw duplicated markup.`,
    );
  } else if (config.uiLibrary !== "none") {
    rules.push(
      `- **UI (${config.uiLibrary})**: Use library primitives consistently with Tailwind CSS v4 utility classes.`,
    );
  }

  if (config.googleFont.enabled) {
    const font = resolveGoogleFont(config.googleFont);
    rules.push(
      `- **Typography**: Load \`${font.summaryLabel}\` via \`--font-sans\`${font.monoFamily ? " and `--font-mono`" : ""}.`,
    );
  }

  if (config.database === "mongodb-mongoose") {
    rules.push(
      "- **Database (MongoDB + Mongoose)**: Reuse a singleton connection helper, define strict schemas with timestamps and indexes, use `.lean()` for read-only queries, and never expose raw DB documents directly to clients.",
    );
  }

  if (config.schemaValidation !== "none") {
    rules.push(
      `- **Validation (${config.schemaValidation})**: Validate all untrusted request bodies, query params, forms, and environment variables at boundaries before processing.`,
    );
  }

  if (config.authEnabled) {
    rules.push(
      "- **Authentication (Better Auth)**: Verify sessions on the server before accessing or mutating private data; return `401` for unauthenticated and `403` for unauthorized requests.",
    );
  }

  if (config.paymentsEnabled && config.paymentProviders.length > 0) {
    rules.push(
      `- **Payments (${config.paymentProviders.join(", ")})**: Always calculate prices on the server from authoritative DB records, verify webhook/IPN signatures before fulfilling orders, and record transactions idempotently.`,
    );
    if (
      config.paymentProviders.includes("sslcommerz") &&
      config.language === "ts"
    ) {
      rules.push(
        "- **SSLCommerz Types**: Declare ambient TypeScript types for `sslcommerz-lts` in `src/types/sslcommerz.d.ts`.",
      );
    }
  }

  return rules;
}

function buildCleanCodeBaseRules(config: ProjectSetupConfig): string[] {
  const pmExec =
    config.packageManager === "npm" ? "npx" : `${config.packageManager} exec`;
  const pmRun =
    config.packageManager === "npm" ? "npm run" : config.packageManager;

  return [
    "## Clean Code & Engineering Rules",
    "- **Safety**: NEVER run `git commit`, `git push`, dev servers (`dev`), or production builds (`build`) autonomously.",
    "- **File Size**: Keep every file under **300 lines**. Split large components, hooks, and services into small, single-responsibility modules.",
    "- **Single Responsibility**: Each function, hook, and component should do one clear job with shallow nesting and early returns.",
    config.language === "ts"
      ? "- **Strict TypeScript**: Avoid `any` and unsafe casts; store shared domain types in `src/types/` with a barrel `index.ts`."
      : "- **Modular JavaScript**: Use clean ES modules, explicit JSDoc contracts for shared utilities, and predictable return shapes.",
    "- **Zero Clutter**: No dead code, unused imports, commented-out code, magic numbers, or stray `console.log` statements.",
    "- **Naming**: Use `PascalCase` for components/types, `camelCase` for functions/hooks/variables, and `kebab-case` for utility and route folders.",
    "- **Error & UX Hygiene**: Handle loading, empty, and error states gracefully; never swallow errors in empty `catch` blocks.",
    "- **Language**: Keep all UI labels, copy, comments, types, and documentation in clear English.",
    config.linter === "biome"
      ? `- **Verify Changes**: Run \`${pmExec} biome check --write .\`${config.language === "ts" ? ` and \`${pmExec} tsc --noEmit\`` : ""} after edits.`
      : config.linter === "eslint"
        ? `- **Verify Changes**: Run \`${pmRun} lint\`${config.language === "ts" ? ` and \`${pmExec} tsc --noEmit\`` : ""} after edits.`
        : config.language === "ts"
          ? `- **Verify Changes**: Run \`${pmExec} tsc --noEmit\` after edits.`
          : "",
  ].filter(Boolean);
}

const OFFICIAL_DOCS_RULES = [
  "## Official Documentation & Latest Standards",
  "- **Read the latest official documentation** before implementing or updating any library (Next.js, React, Mongoose, Better Auth, Stripe, SSLCommerz, Tailwind CSS, shadcn/ui, etc.).",
  "- Check for recent breaking changes and deprecations instead of relying on outdated patterns.",
  "- Prefer stable, officially recommended APIs and security defaults.",
];

export function buildDirectAgentsFiles(
  config: ProjectSetupConfig,
  stackBadges: string[],
): DirectAgentsFile[] {
  const fw = getFrameworkMeta(config.framework);
  const split = config.backend === "express-ts";
  const cleanRules = buildCleanCodeBaseRules(config);
  const frameworkRules = buildFrameworkRules(config);
  const stackRules = buildStackCleanRules(config);

  if (!split) {
    const content = [
      `# AGENTS.md — ${config.projectName}`,
      "",
      `> Stack: ${stackBadges.join(" · ")}`,
      "",
      ...cleanRules,
      "",
      ...frameworkRules,
      ...(stackRules.length > 0 ? ["", "## Stack Rules", ...stackRules] : []),
      "",
      ...OFFICIAL_DOCS_RULES,
    ].join("\n");

    return [{ id: "agents-root", filename: "AGENTS.md", content }];
  }

  const feContent = [
    `# AGENTS.md — ${config.projectName} Frontend`,
    "",
    `> Framework: ${fw.label} · Tailwind CSS · UI: ${config.uiLibrary}`,
    "",
    "## Frontend Boundaries",
    "- Never import backend database models, secrets, or payment secret keys into client bundles.",
    `- Route API calls through \`${config.importAlias.replace(/\/\*$/, "")}/services/\` using \`API_URL\`.`,
    "",
    ...cleanRules,
    "",
    ...frameworkRules,
    "",
    ...OFFICIAL_DOCS_RULES,
  ].join("\n");

  const beResponsibilities = [
    "- Follow clean layers: `routes/` (validation) -> `controllers/` (HTTP envelope) -> `services/` (business logic) -> `models/` (Mongoose schemas).",
    "- Centralize error handling in typed Express error middleware; never leak raw stack traces in production.",
    config.backendSecurity
      ? "- Apply `helmet`, strict origin `cors`, and `express-rate-limit` on public and auth endpoints."
      : "",
    config.pinoLogging
      ? "- Use structured `pino` logging instead of `console.log`."
      : "",
    ...stackRules.filter(
      (line) =>
        line.includes("MongoDB") ||
        line.includes("Better Auth") ||
        line.includes("Payments") ||
        line.includes("SSLCommerz") ||
        line.includes("Validation"),
    ),
  ].filter(Boolean);

  const beContent = [
    `# AGENTS.md — ${config.projectName} Express API`,
    "",
    `> Runtime: Express.js + Strict TypeScript${config.database === "mongodb-mongoose" ? " · MongoDB (Mongoose)" : ""}${config.authEnabled ? " · Better Auth" : ""}`,
    "",
    "## Backend Clean Architecture",
    ...beResponsibilities,
    "",
    ...cleanRules,
    "",
    ...OFFICIAL_DOCS_RULES,
  ].join("\n");

  return [
    { id: "agents-fe", filename: "frontend/AGENTS.md", content: feContent },
    { id: "agents-be", filename: "backend/AGENTS.md", content: beContent },
  ];
}
