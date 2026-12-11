import { sanitizeProjectName } from "@/lib/reconcile-config";
import { getFrameworkMeta, resolveGoogleFont } from "@/registry";
import type {
  DirectAgentsFile,
  DirectoryPurposeItem,
  GeneratedFileItem,
  ProjectSetupConfig,
} from "@/types";
import { formatFrameworkSpecificNotes } from "./agents-files";

export { buildDirectAgentsFiles, buildStackBadges } from "./agents-files";

interface MasterPromptInput {
  config: ProjectSetupConfig;
  stackBadges: string[];
  installFrontendCommand: string;
  installBackendCommand: string | null;
  folderTree: string;
  directoryGuide: DirectoryPurposeItem[];
  configFiles: GeneratedFileItem[];
  frontendEnvExample: string | null;
  backendEnvExample: string | null;
  directAgentsFiles: DirectAgentsFile[];
}

function buildUnifiedPrompt(
  input: MasterPromptInput,
  includeCliBootstrap: boolean,
): string {
  const {
    config,
    stackBadges,
    installFrontendCommand,
    installBackendCommand,
    folderTree,
    directoryGuide,
    configFiles,
    frontendEnvExample,
    backendEnvExample,
    directAgentsFiles,
  } = input;

  const fw = getFrameworkMeta(config.framework);
  const slug = sanitizeProjectName(config.projectName);
  const purpose =
    config.appPurpose.trim() ||
    `Build ${slug} as a modular, production-ready ${fw.label} application.`;
  const modules =
    config.coreModules.trim() ||
    "Core user workflows, dashboard/management views, typed API layer, and clean responsive navigation.";

  const lines: string[] = [
    `# One-Click Agent ${includeCliBootstrap ? "Bootstrap" : "Structure & Rules"} Prompt — ${config.projectName}`,
    "",
    "Execute the phases below in order inside the workspace. Do NOT run `git commit`, `git push`, dev servers, or production builds unless explicitly requested.",
    "",
    "## 1. Scope & Locked Stack",
    `- **Objective**: ${purpose}`,
    `- **Core Modules**: ${modules}`,
    `- **Stack**: ${stackBadges.join(" · ")}`,
    ...formatFrameworkSpecificNotes(config),
    `- **Import Alias**: \`${config.importAlias}\``,
    config.uiLibrary !== "none"
      ? `- **UI System**: \`${config.uiLibrary}\`${config.uiLibrary === "shadcn-ui" ? ` (base: \`${config.shadcn.base}\`, style: \`${config.shadcn.style}\`, color: \`${config.shadcn.baseColor}\`, icons: \`${config.shadcn.iconLibrary}\`)` : ""}`
      : "- **UI System**: Custom CSS / utility classes only",
    ...(config.googleFont.enabled
      ? (() => {
          const font = resolveGoogleFont(config.googleFont);
          const method =
            config.framework === "nextjs"
              ? `\`next/font/google\` (${font.sansNextImport}${font.monoNextImport ? `, ${font.monoNextImport}` : ""})`
              : config.framework === "nuxt"
                ? "`@nuxt/fonts` module"
                : `Google Fonts CSS (\`${font.googleFontsUrl}\`)`;
          return [
            `- **Typography (Google Fonts)**: \`${font.summaryLabel}\` via ${method}`,
          ];
        })()
      : []),
    `- **Database / State / Fetching / Forms / Validation**: \`${config.database}\` · \`${config.stateManagement}\` · \`${config.dataFetching}\` · \`${config.formManagement}\` · \`${config.schemaValidation}\``,
    `- **Auth**: ${config.authEnabled ? `${config.authProvider} (${config.authFeatures.join(", ")})` : "Disabled"} | **Payments**: ${config.paymentsEnabled && config.paymentProviders.length > 0 ? config.paymentProviders.join(", ") : "Disabled"}`,
    `- **Deploy Target**: \`${config.deployTarget}\` | **Testing**: \`${config.testing}\` | **Docker**: ${config.docker.enabled ? "Enabled" : "Off"}`,
    "- **Official Docs First**: Before writing or updating code for any technology (e.g., Next.js, Better Auth, Google Sign-In / OAuth, Google AI Studio / AI SDKs, and all other stack packages), read its latest official documentation to verify current APIs, breaking changes, and best practices.",
    "",
  ];

  let phase = 2;

  if (includeCliBootstrap) {
    lines.push(
      `## ${phase}. CLI Scaffolding & Dependencies`,
      "Run these non-interactive setup commands in order:",
      "```bash",
      installFrontendCommand,
      ...(installBackendCommand
        ? ["", "# Backend API setup", installBackendCommand]
        : []),
      "```",
      "",
    );
    phase += 1;
  }

  lines.push(
    `## ${phase}. Folder Structure & Module Boundaries`,
    `Create and follow this \`${config.architecturePattern}\` directory structure:`,
    "```text",
    folderTree,
    "```",
    "",
    "### Directory Responsibilities",
    ...directoryGuide.map(
      (dir) => `- \`${dir.path}\` — ${dir.purpose} (e.g. \`${dir.keyFiles}\`)`,
    ),
    "",
  );
  phase += 1;

  if (configFiles.length > 0 || frontendEnvExample || backendEnvExample) {
    lines.push(`## ${phase}. Config & Environment Files`);
    if (frontendEnvExample) {
      const envPath = installBackendCommand
        ? "frontend/.env.example"
        : ".env.example";
      lines.push(
        `Write \`${envPath}\`:`,
        "```dotenv",
        frontendEnvExample,
        "```",
        "",
      );
    }
    if (backendEnvExample) {
      lines.push(
        "Write `backend/.env.example`:",
        "```dotenv",
        backendEnvExample,
        "```",
        "",
      );
    }
    for (const file of configFiles) {
      lines.push(
        `Ensure \`${file.path}\` matches:`,
        `\`\`\`${file.language}`,
        file.content,
        "```",
        "",
      );
    }
    phase += 1;
  }

  if (directAgentsFiles.length > 0) {
    const preserveNote =
      config.framework === "nextjs" && config.nextjs.agentsMd
        ? "If `AGENTS.md` already contains `<!-- BEGIN:nextjs-agent-rules --> ... <!-- END:nextjs-agent-rules -->`, **PRESERVE** that block intact and append the project rules directly below it."
        : "Create the file(s) with the exact rules below.";

    lines.push(`## ${phase}. Repository Rules (AGENTS.md)`, preserveNote, "");
    for (const file of directAgentsFiles) {
      lines.push(
        `### \`${file.filename}\``,
        "```markdown",
        file.content,
        "```",
        "",
      );
    }
    phase += 1;
  }

  const pmExec =
    config.packageManager === "npm" ? "npx" : config.packageManager;
  const pmRun =
    config.packageManager === "npm" ? "npm run" : config.packageManager;
  const verifyChecks: string[] = [];
  if (config.language === "ts") verifyChecks.push(`\`${pmExec} tsc --noEmit\``);
  if (config.linter === "biome") {
    verifyChecks.push(`\`${pmExec} biome check .\``);
  } else if (config.linter === "eslint") {
    verifyChecks.push(`\`${pmRun} lint\``);
  }

  lines.push(
    `## ${phase}. Final Verification`,
    "1. Confirm all directories, config files, `.env.example`, and `AGENTS.md` are in place.",
    verifyChecks.length > 0
      ? `2. Run ${verifyChecks.join(" and ")} and fix any errors.`
      : "2. Confirm zero syntax errors, dead code, or unused imports.",
    "3. Summarize what was created and stop — do not start dev servers or commit.",
  );

  return lines.join("\n");
}

export function buildAgentMasterPrompt(input: MasterPromptInput): string {
  return buildUnifiedPrompt(input, true);
}

export function buildAgentRulesOnlyPrompt(input: MasterPromptInput): string {
  return buildUnifiedPrompt(input, false);
}
