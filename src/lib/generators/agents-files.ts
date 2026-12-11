import { getFrameworkMeta, resolveGoogleFont } from "@/registry";
import type { DirectAgentsFile, ProjectSetupConfig } from "@/types";

export function buildStackBadges(config: ProjectSetupConfig): string[] {
  const fw = getFrameworkMeta(config.framework);
  const badges: string[] = [
    fw.label,
    config.packageManager,
    config.language === "ts" ? "TypeScript" : "JavaScript",
    config.backend === "express-ts"
      ? "Express TS API"
      : config.backend === "native-fullstack"
        ? "Full-Stack"
        : "Frontend-Only",
  ];
  if (config.tailwind) badges.push("Tailwind CSS");
  if (config.linter !== "none") {
    badges.push(config.linter === "biome" ? "Biome" : "ESLint");
  }
  if (config.uiLibrary !== "none") badges.push(config.uiLibrary);
  if (config.googleFont.enabled) {
    badges.push(`Font: ${resolveGoogleFont(config.googleFont).summaryLabel}`);
  }
  if (config.authEnabled) badges.push(`Auth: ${config.authProvider}`);
  if (config.paymentsEnabled && config.paymentProviders.length > 0) {
    badges.push(`Pay: ${config.paymentProviders.join(" + ")}`);
  }
  if (config.database !== "none") badges.push(config.database);
  if (config.docker.enabled) badges.push("Docker");
  if (config.testing !== "none") badges.push(`Test: ${config.testing}`);
  return badges;
}

export function formatFrameworkSpecificNotes(
  config: ProjectSetupConfig,
): string[] {
  switch (config.framework) {
    case "nextjs": {
      const n = config.nextjs;
      return [
        `- Next.js Router: \`${n.router}\` (${config.srcDir ? "`src/` directory enabled" : "root directory"})`,
        `- Bundler & Compiler: Turbopack=${n.turbopack}, Cache Components=${n.cacheComponents}, React Compiler=${n.reactCompiler}`,
        `- Official Next.js AGENTS.md: ${n.agentsMd ? "Enabled (`--agents-md` — preserve `<!-- BEGIN:nextjs-agent-rules -->` block)" : "Disabled (`--no-agents-md`)"}`,
        ...(n.router === "app"
          ? [
              "- Rule: Every `page.tsx` is a Server Component under ~15 lines exporting `metadata`; interactive client UI lives in `*Client.tsx`.",
            ]
          : []),
      ];
    }
    case "react-vite":
      return [
        `- React Vite Router: \`${config.reactVite.router}\`, SWC=${config.reactVite.swc}`,
      ];
    case "nuxt":
      return [
        `- Nuxt Modules: Pinia=${config.vueNuxt.pinia}, Nitro Server Routes=${config.backend === "native-fullstack"}`,
      ];
  }
}

export function buildDirectAgentsFiles(
  config: ProjectSetupConfig,
  stackBadges: string[],
): DirectAgentsFile[] {
  if (!config.includeProjectAgentsMd) return [];

  const fw = getFrameworkMeta(config.framework);
  const split = config.backend === "express-ts";
  const pmExec =
    config.packageManager === "npm" ? "npx" : config.packageManager;

  const sharedRules = [
    "## Critical Rules",
    "- **NEVER** run `git commit`, `git push`, `dev`, or `build` scripts autonomously.",
    `- Maximum **${config.maxFileLines} lines** per file — extract focused hooks, helpers, and subcomponents cleanly.`,
    `- Strict ${config.language === "ts" ? "TypeScript (`no any`, strict imports)" : "clean modular JS"}; zero dead code, unused imports, or \`console.log\`.`,
    "- Write all UI copy, comments, types, and docs in clear English.",
    config.schemaValidation !== "none"
      ? `- Validate untrusted input and environment config via \`${config.schemaValidation}\`.`
      : "",
    config.googleFont.enabled
      ? `- Typography: Use Google Fonts (\`${resolveGoogleFont(config.googleFont).summaryLabel}\`) via \`--font-sans\`${config.googleFont.mono !== "none" ? " and `--font-mono`" : ""}.`
      : "",
    config.linter === "biome"
      ? `- Format & lint with \`${pmExec} biome check --write .\`.`
      : config.linter === "eslint"
        ? "- Run configured ESLint checks cleanly before wrapping up edits."
        : "",
  ].filter(Boolean);

  const docStandards = [
    "## Official Documentation & Latest Standards",
    "- **Always read the latest official documentation** before implementing or updating any technology in this project (including Next.js, Better Auth, Google Sign-In / OAuth, Google AI Studio / AI SDKs, database ORMs, UI libraries, and payment SDKs).",
    "- Check for recent updates, breaking changes, and deprecated APIs rather than relying on outdated patterns.",
    "- Always use the latest stable, officially recommended APIs, packages, and security practices for every technology.",
  ];

  if (!split) {
    const content = [
      `# AGENTS.md — ${config.projectName}`,
      "",
      `> Stack: ${stackBadges.join(" · ")}`,
      "",
      `## Architecture (${config.architecturePattern})`,
      `- Framework: **${fw.label}**`,
      `- Directories: \`${config.directories.join("`, `")}\``,
      ...formatFrameworkSpecificNotes(config),
      "",
      ...sharedRules,
      "",
      ...docStandards,
    ].join("\n");

    return [{ id: "agents-root", filename: "AGENTS.md", content }];
  }

  const feContent = [
    `# AGENTS.md — ${config.projectName} Frontend`,
    "",
    `> Framework: ${fw.label} · UI: ${config.uiLibrary} · State: ${config.stateManagement}`,
    "",
    "## Frontend Responsibilities",
    "- Never import database ORMs, backend secrets, or payment secret keys into client bundles.",
    `- Route API calls cleanly through \`${config.importAlias.replace(/\/\*$/, "")}/services/\` targeting \`API_URL\`.`,
    ...formatFrameworkSpecificNotes(config),
    "",
    ...sharedRules,
    "",
    ...docStandards,
  ].join("\n");

  const beResponsibilities = [
    "- Keep routes thin: validate with Zod -> delegate to services -> return explicit typed JSON envelopes.",
    config.backendSecurity
      ? "- Apply `helmet`, strict origin `cors`, and `express-rate-limit` on public and auth endpoints."
      : "",
    config.paymentsEnabled && config.paymentProviders.includes("sslcommerz")
      ? "- Declare ambient types for `sslcommerz-lts` in `src/types/sslcommerz.d.ts` and verify IPN/transactions server-side."
      : "",
  ].filter(Boolean);

  const beContent = [
    `# AGENTS.md — ${config.projectName} Express API`,
    "",
    `> Runtime: Express.js + Strict TypeScript · DB: ${config.database}${config.authEnabled ? ` · Auth: ${config.authProvider}` : ""}`,
    "",
    "## Backend Responsibilities",
    ...beResponsibilities,
    "",
    ...sharedRules,
    "",
    ...docStandards,
  ].join("\n");

  return [
    { id: "agents-fe", filename: "frontend/AGENTS.md", content: feContent },
    { id: "agents-be", filename: "backend/AGENTS.md", content: beContent },
  ];
}
