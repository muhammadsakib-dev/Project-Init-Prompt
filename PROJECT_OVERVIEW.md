# Prompt Hub (`web-tach`) — Complete Website Overview for AI Agents

> **Purpose:** This document gives any AI assistant a complete, accurate mental model of the **Prompt Hub** website—its purpose, tech stack, routes, architecture, data registries, code/prompt generators, state persistence, design system, and development rules.

---

## 1. What Prompt Hub Is

**Prompt Hub** is a **frontend-only, static personal reference and project-scaffolding workbench** (deployed on Vercel; no backend, no database, no authentication).

Users configure a web project once—via a **5-step Setup Builder** or **Templates Hub**—and immediately get:
1. **1-Click AI Agent Prompts**:
   - **Full Bootstrap Prompt** (`agentMasterPrompt`) — merges CLI commands, config files, `.env.example`, folder structure, `AGENTS.md`, and optional app brief into one prompt.
   - **Structure & Rules Only Prompt** (`agentRulesOnlyPrompt`) — for existing repositories.
2. **Automated Setup Scripts & Disk Bundles**:
   - `setup-all.ps1` (Windows PowerShell) and `setup-all.sh` (macOS/Linux Bash) with optional cryptographically generated auth secrets.
   - **Direct Folder Export** via the browser File System Access API (`showDirectoryPicker`), creating `<slug>-installer/` containing `run-setup.bat`, `setup-all.ps1`, `setup-all.sh`, config files, and `.env.example`.
3. **Inspectable Configs, `AGENTS.md`, Daily Commands & Day-2 Prompts**:
   - Generated config files (`package.json` additions, `biome.json`, `components.json`, `Dockerfile`, `docker-compose.yml`, etc.), `AGENTS.md`, feature-specific Day-2 prompts, and verified npm package metadata.

---

## 2. Tech Stack & Tooling

- **Framework**: Next.js `16.4.6` (App Router, `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, Turbopack CSS loader)
- **Language**: TypeScript `^5` (`strict` mode)
- **React**: React `19.3.0` + `react-dom` `19.3.0`
- **Styling**: Tailwind CSS v4 (`@tailwindcss/turbopack` `4.3.3`), `tw-animate-css`, `shadcn` (`^4.24.1`)
- **UI Primitives**: `@base-ui/react` (`^1.9.0`), `class-variance-authority`, `lucide-react` (`^1.86.0`)
- **Linting & Formatting**: Biome `2.4.2` (`pnpm lint` -> `biome check`, `pnpm format` -> `biome format --write`)
- **Package Manager**: `pnpm@12.26.0`

---

## 3. Routes & User Flows

### `/` — One-Click Project Setup Builder (`src/app/page.tsx` -> `HomeClient.tsx`)
- **Quick Presets Bar** (`QuickPresetsBar.tsx`): 1-click starter presets (`Next.js SaaS + Better Auth`, `Next.js Clean Frontend`, `Next.js + Express E-Commerce`, `React (Vite) Analytics SPA`, `Nuxt.js Full-Stack App`).
- **5-Step Configuration Wizard** (`WizardStepper.tsx`):
  - **01 Foundation** (`StepFoundation.tsx`): Project slug, package manager (`pnpm`, `npm`, `yarn`, `bun`), core framework (`nextjs`, `react-vite`, `nuxt`), backend architecture (`frontend-only`, `native-fullstack`, `express-ts`).
  - **02 CLI Setup** (`StepFrameworkConfig.tsx`): Language (`ts`/`js`), Tailwind CSS, linter (`biome`/`eslint`/`none`), `src/` directory, import alias, framework-specific flags (`nextjs`: router `app`/`pages`/`api`, `turbopack`, `cacheComponents`, `reactCompiler`, `agentsMd`, `agentFeedback`, `empty`, `disableGit`; `reactVite`: `router`, `swc`; `vueNuxt`: `pinia`).
  - **03 UI & Data** (`StepUiAndData.tsx`): Compatible UI library (`shadcn-ui`, `heroui`, `nuxt-ui`, `shadcn-vue`, `daisyui`, `none`) + shadcn options (`base`, `style`, `baseColor`, `cssVariables`, `iconLibrary`, `starterPrimitives`), database (`none`, `mongodb-mongoose`, `postgres-drizzle`, `postgres-prisma`, `supabase-db`), state (`zustand`, `pinia`, `redux-toolkit`, `none`), data fetching (`tanstack-query`, `swr`, `native-fetch`, `none`), forms (`react-hook-form`, `vee-validate`, `none`), schema validation (`zod`, `valibot`, `none`).
  - **04 Features & Ops** (`StepFeaturesOps.tsx`, optional): Auth (`better-auth`, `authjs`, `clerk`, `supabase` + auth features), Payments (`stripe`, `sslcommerz`, `lemon-squeezy`, `paddle`), Docker (`Dockerfile`, `docker-compose.yml`, services: `postgres`, `mongodb`, `redis`), Quality Tools (`prettier`, `husky`, `lint-staged`, `commitlint`, `editorconfig`, `typecheck`), Testing (`vitest`, `playwright`, `both`, `none`), observability/security (`backendSecurity`, `pinoLogging`, `sentryMonitoring`), deploy target (`vercel`, `docker-vps`, `cloudflare`, `netlify`).
  - **05 Structure** (`StepBlueprintBrief.tsx`): Architecture pattern (`standard`, `feature-based`, `component-based`, `modular`, `domain-driven`, `clean`, `fullstack-split`), directories, `includeProjectAgentsMd`, `maxFileLines` (`250`/`300`/`350`), optional `appPurpose` & `coreModules`.
- **Desktop Layout (`1024px+`)**: 7-col active step card + 5-col sticky `LiveSummaryRail.tsx` with instant `Copy Agent Prompt`, `Copy Script`, and `Verify Packages` dialog (`VerifyPackagesDialog.tsx`).
- **Summary View** (`SummaryOutputHub.tsx`):
  - `OneClickLaunchpad.tsx`: Unified AI Agent prompt & Terminal/Auto-Script + Folder Export.
  - Inspection tabs: `ConfigFilesPanel.tsx` (config files, `.env.example`, `AGENTS.md`, folder tree) and `DailyCommandsPanel.tsx` (daily CLI commands & Day-2 feature prompts).
  - Shareable URLs (`/?...&view=summary`) and "Save as Template" dialog.

### `/templates` — Templates Hub (`src/app/templates/page.tsx` -> `TemplatesClient.tsx`)
- Displays **6 built-in curated templates** (`BUILTIN_TEMPLATES` in `src/registry/templates.ts`) plus **locally saved user templates** (`useSavedTemplates`).
- Supports category filtering (`all`, `saas`, `fullstack`, `frontend`, `backend-api`, `saved`), text search, 1-click Agent Prompt / CLI copy, `TemplatePreviewDialog.tsx`, `"Customize"` handoff to `/?...`, and JSON Export/Import (`prompt-hub-templates.json`).

---

## 4. Directory & Module Map

```text
src/
├── app/
│   ├── layout.tsx              # Root layout, Inter & JetBrains Mono fonts, theme init script
│   ├── globals.css             # Tailwind v4 tokens (Warm Mineral Stone + Forest Pine)
│   ├── page.tsx / HomeClient.tsx / loading.tsx / error.tsx / not-found.tsx
│   ├── builder/                # Wizard steps, SummaryOutputHub, Launchpad, LiveSummaryRail
│   └── templates/              # Templates Hub route + TemplateCard & TemplatePreviewDialog
├── components/
│   ├── AppShell.tsx            # Page wrapper with sticky HeaderBar
│   ├── HeaderBar.tsx           # 56px translucent header (Setup Builder, Templates, ThemeToggle)
│   ├── CodeBlock.tsx           # Monospace code viewer with copy action
│   ├── StackBadgeList.tsx      # Stack summary badges
│   ├── ThemeToggle.tsx         # Light/Dark toggle (prompt-light / prompt-dark)
│   ├── ErrorFallback.tsx       # Shared route error UI
│   └── ui/                     # shadcn/ui Base UI primitives (button, card, dialog, tabs, etc.)
├── registry/                   # Static option catalogs & defaults
│   ├── defaults.ts             # WIZARD_STEPS & DEFAULT_SETUP_CONFIG
│   ├── frameworks.ts           # PACKAGE_MANAGERS, FRAMEWORKS, BACKEND_ARCHITECTURES
│   ├── ui-libraries.ts         # UI library compatibility & shadcn options
│   ├── auth-payments.ts        # Auth providers/features & payment gateways
│   ├── quality-tools.ts        # Quality tools, testing, architecture patterns, directories
│   ├── additional-stack.ts     # Databases, state, fetching, forms, validation, deploy targets
│   └── templates.ts            # 6 BUILTIN_TEMPLATES & QUICK_PRESET_IDS
├── lib/
│   ├── reconcile-config.ts     # Auto-reconciles incompatible stack choices + returns changeSummary
│   ├── compatibility-issues.ts # Non-blocking warnings/info surfaced in UI
│   ├── stack-url.ts / stack-url-sets.ts # URL query serialization & validation
│   ├── storage.ts              # Safe localStorage hook (useStoredState)
│   ├── saved-templates.ts      # User template CRUD + JSON import/export (max 24 items)
│   ├── clipboard.ts            # useCopyAction hook
│   ├── installer-scripts.ts / installer-shell-helpers.ts # .ps1 / .sh / .bat generators
│   ├── folder-export.ts        # File System Access API bundle writer
│   └── generators/             # Pure output generation pipeline (generateBuilderOutput)
│       ├── index.ts            # Orchestrates all generators into GeneratedBuilderOutput
│       ├── cli-commands.ts / cli-deps.ts / pm-helpers.ts
│       ├── config-files.ts / docker-files.ts / env-files.ts
│       ├── folder-tree.ts / daily-commands-gen.ts / package-audit.ts
│       └── ai-prompts.ts / agents-files.ts / feature-prompts.ts
└── types/
    ├── builder.ts              # ProjectSetupConfig and all union ID types
    ├── output.ts               # GeneratedBuilderOutput, ProjectTemplateItem, SavedUserTemplate
    └── index.ts                # Barrel export
```

---

## 5. Key Architectural Mechanisms

- **Auto-Reconciliation (`reconcileSetupConfig`)**: Every config change passes through `reconcileSetupConfig(prev, patch)` in `src/lib/reconcile-config.ts`. For example, switching to `react-vite` switches `native-fullstack` to `frontend-only`, switching `framework` updates incompatible UI/state/form tools to framework-compatible defaults, and returns a `changeSummary` enabling the UI's Undo banner.
- **Pure Generator Pipeline (`generateBuilderOutput`)**: `src/lib/generators/index.ts` deterministically transforms `ProjectSetupConfig` into `GeneratedBuilderOutput` (CLI commands, config files, `.env.example`, folder tree, `AGENTS.md`, AI prompts, Day-2 prompts, and verified packages).
- **Client Persistence (`localStorage`)**:
  - `prompt-hub-theme`: `"prompt-light"` or `"prompt-dark"`
  - `prompt-hub.builder.v3`: Current `{ config, step }` workspace state
  - `prompt-hub.user-templates.v1`: Up to 24 user-saved templates
- **URL State Sharing (`stack-url.ts`)**: Encodes/decodes `ProjectSetupConfig` in URL search params with strict enum/set validation (`stack-url-sets.ts`).

---

## 6. Design System & Non-Negotiable Rules

- **Palette**: Warm Mineral Stone (`#F7F7F4` light / `#111311` dark) + Botanical Forest Pine (`#1F6E58` light / `#1F735B` dark), fonts `Inter` (`--font-inter`) and `JetBrains Mono` (`--font-jetbrains-mono`).
- **Conventions from `AGENTS.md`**:
  - Every `page.tsx` is a Server Component, exports `metadata`, and stays under ~15 lines; interactive UI lives in `*Client.tsx`.
  - Every route has `loading.tsx` and `error.tsx`.
  - Max **300 lines** per file; shared types in `src/types/` with barrel `index.ts`.
  - Feature folder structure: `page.tsx`, `loading.tsx`, `error.tsx`, `*Client.tsx`, `components/index.ts`.
  - No dead code, unused imports, commented-out code, or `console.log`. All UI text, labels, and prompts are in English.
  - Agents must **never** run `git commit`, `git push`, `pnpm dev`, or `pnpm build`.
