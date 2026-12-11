import { getFrameworkMeta, resolveGoogleFont } from "@/registry";
import type { FeaturePromptItem, ProjectSetupConfig } from "@/types";

export function buildFeaturePrompts(
  config: ProjectSetupConfig,
): FeaturePromptItem[] {
  const fw = getFrameworkMeta(config.framework);
  const split = config.backend === "express-ts";
  const prompts: FeaturePromptItem[] = [];

  prompts.push({
    id: "core-feature",
    label: "Build Core Feature",
    description: `Scaffold an end-to-end feature module for ${fw.label} following your ${config.architecturePattern} architecture.`,
    filename: "feature-prompt.md",
    content: `# Build New Feature — ${config.projectName}

Implement the **[FEATURE NAME]** module cleanly inside the \`${config.architecturePattern}\` architecture.

## Stack Constraints
- Framework: ${fw.label} (${config.language.toUpperCase()})${split ? " + Express TypeScript API (`backend/`)" : ""}
- UI System: ${config.uiLibrary}${config.tailwind ? " + Tailwind CSS" : ""}
- Max Lines Per File: ${config.maxFileLines} lines

## Implementation Steps
1. Check the latest official documentation for every relevant technology before coding (e.g., ${fw.label}, Better Auth, Google Sign-In / OAuth, Google AI Studio / AI SDKs, and other stack packages) to use current APIs and best practices.
2. Define strict domain types in \`types/\` before writing components or handlers.
3. Validate request/form inputs with \`${config.schemaValidation}\` (${config.formManagement !== "none" ? config.formManagement : "native form handlers"}).
4. ${split ? "Create the Express route + service + controller in `backend/src/`, and typed API client calls in `frontend/`." : "Implement data mutations and read queries using framework conventions."}
5. Extract reusable sub-components so every file stays under ${config.maxFileLines} lines.
6. Verify with clean linting/typechecking once edits finish.`,
  });

  if (config.uiLibrary !== "none") {
    prompts.push({
      id: "ui-polish",
      label: "UI & Responsive Polish",
      description: `Refine components with ${config.uiLibrary} accessibility, keyboard focus states, and dark/light tokens.`,
      filename: "ui-polish-prompt.md",
      content: `# UI & Accessibility Review — ${config.uiLibrary}

Audit existing views and components in \`${config.projectName}\`:
- Use \`${config.uiLibrary}\` primitives consistently rather than ad-hoc HTML elements.
${config.uiLibrary === "shadcn-ui" ? `- Match shadcn preset: base=\`${config.shadcn.base}\`, style=\`${config.shadcn.style}\`, baseColor=\`${config.shadcn.baseColor}\`, icons=\`${config.shadcn.iconLibrary}\`.` : ""}
${config.googleFont.enabled ? `- Maintain consistent typography using Google Fonts: \`${resolveGoogleFont(config.googleFont).summaryLabel}\` via \`--font-sans\`${config.googleFont.mono !== "none" ? " and `--font-mono`" : ""}.` : ""}
- Verify responsive layouts across mobile (375px), tablet (768px), and desktop (1280px+).
- Ensure interactive controls have \`>= 40px\` tap targets, visible focus rings, and accessible labels.`,
    });
  }

  if (config.database !== "none") {
    prompts.push({
      id: "database-schema",
      label: "Database Schema & Seed",
      description: `Add or extend schemas, indexes, and typed repositories for ${config.database}.`,
      filename: "database-prompt.md",
      content: `# Database Schema & Repository — ${config.database}

Create or update the database schema for **[ENTITY NAME]**:
- Engine: \`${config.database}\`${split ? " (located inside `backend/src/`)" : ""}
- Check the latest official \`${config.database}\` documentation before writing schemas or migrations to ensure up-to-date syntax and best practices.
- Define strict field constraints, indexes, createdAt/updatedAt timestamps, and foreign-key relations.
- Wrap all env vars cleanly using \`${config.schemaValidation === "none" ? "explicit validation" : config.schemaValidation}\` at startup.
- Provide idempotent seed scripts without touching production data.`,
    });
  }

  if (config.authEnabled) {
    prompts.push({
      id: "auth-security",
      label: "Auth & RBAC Wiring",
      description: `Wire ${config.authProvider} sessions, protected routes, and role permissions.`,
      filename: "auth-prompt.md",
      content: `# Authentication & Access Control — ${config.authProvider}

Configure complete authentication for \`${config.projectName}\`:
- Provider: \`${config.authProvider}\`
- Enabled Capabilities: ${config.authFeatures.join(", ") || "sessions & route protection"}
- Read the latest official documentation for \`${config.authProvider}\`${config.authFeatures.includes("oauth-google-github") ? " and Google Sign-In / OAuth" : ""} before wiring auth handlers, callbacks, and session middleware so deprecated patterns are avoided.
- Enforce session validation at server boundaries before querying or mutating private data.
- Reject unauthenticated requests with 401 and unauthorized roles with 403.`,
    });
  }

  if (config.paymentsEnabled && config.backend !== "frontend-only") {
    prompts.push({
      id: "payments-webhooks",
      label: "Checkout & Webhooks",
      description: `Implement server-side checkout and webhook verification for ${config.paymentProviders.join(", ") || "payments"}.`,
      filename: "payments-prompt.md",
      content: `# Payment Checkout & Webhook Verification

Implement checkout initiation and server webhook verification for:
- Providers: ${config.paymentProviders.join(", ") || "Stripe"}
- Check the latest official SDK and webhook documentation for ${config.paymentProviders.join(", ") || "Stripe"} before implementing checkout or webhook handlers.
- Rules: Compute totals on the server from authoritative DB pricing — never trust client prices.
- Verify webhook signatures/IPN hashes before fulfilling orders and record transaction IDs idempotently.${
        config.paymentProviders.includes("sslcommerz") &&
        config.language === "ts"
          ? "\n- Include an ambient declaration `src/types/sslcommerz.d.ts` for `sslcommerz-lts`."
          : ""
      }`,
    });
  }

  prompts.push({
    id: "deploy-hardening",
    label: "Production Readiness",
    description: `Prepare ${config.deployTarget} build settings, env audits, and health checks.`,
    filename: "deploy-prompt.md",
    content: `# Pre-Deployment Audit (${config.deployTarget})

Review \`${config.projectName}\` before deploying to \`${config.deployTarget}\`:
- Confirm zero hardcoded secrets, complete \`.env.example\`, and strict CSP/CORS origin validation.${config.docker.enabled ? "\n- Verify multi-stage `Dockerfile` and `docker-compose.yml` healthchecks match service ports." : ""}
- Confirm zero unused imports, zero debug logs, and passing typecheck + lint checks.`,
  });

  return prompts;
}
