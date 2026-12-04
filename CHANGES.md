# Content Corrections Log

This file records every approved change made while importing content from the three source files (`commands.md`, `init-prompts.md`, `meta-prompts.md`) into `content/`. All other prompts and commands were copied verbatim.

## 1. Replace `--eslint=false` / `"without ESLint"` with `--biome` and remove duplicate Next.js Biome install/init steps

### `setup-commands.md` (from `commands.md`)
- **`content/static-landing/setup-commands.md`**
  - Replaced `--eslint=false` with `--biome` in `pnpm create next-app@latest my-landing-page --ts --tailwind --app --biome`.
  - Removed `# ৫. Biome (Lint & Format) সেটআপ`, `pnpm add -D -E @biomejs/biome`, and `pnpm biome init` (handled by `--biome`).
- **`content/local-dashboard/setup-commands.md`**
  - Replaced `--eslint=false` with `--biome` in `pnpm create next-app@latest my-local-dashboard --ts --tailwind --app --biome`.
  - Removed `# ৪. Biome সেটআপ`, `pnpm add -D -E @biomejs/biome`, and `pnpm biome init`.
- **`content/fullstack-no-auth/setup-commands.md`**
  - Frontend (`A. Frontend সেটআপ`): replaced `--eslint=false` with `--biome` in `pnpm create next-app@latest frontend --ts --tailwind --app --biome`, and removed `pnpm add -D -E @biomejs/biome && pnpm biome init`.
  - Backend (`B. Backend সেটআপ`): kept `@biomejs/biome` and `pnpm biome init` intact.
- **`content/fullstack-auth/setup-commands.md`**
  - Frontend (`A. Frontend সেটআপ`): replaced `--eslint=false` with `--biome` in `pnpm create next-app@latest frontend --ts --tailwind --app --biome`, and removed `pnpm add -D -E @biomejs/biome && pnpm biome init`.
  - Backend (`B. Backend সেটআপ`): kept `@biomejs/biome` and `pnpm biome init` intact.
- **`content/ecommerce-saas/setup-commands.md`**
  - Frontend (`A. Frontend সেটআপ`): replaced `--eslint=false` with `--biome` in `pnpm create next-app@latest frontend --ts --tailwind --app --biome`, and removed `pnpm add -D -E @biomejs/biome && pnpm biome init`.
  - Backend (`B. Backend সেটআপ`): kept `@biomejs/biome` and `pnpm biome init` intact.

### `init-prompt.md` (from `init-prompts.md`)
- **`content/static-landing/init-prompt.md`**
  - Replaced `without ESLint` with `--biome` in step 1.
  - Removed step 5 (`Install and initialize @biomejs/biome for linting and formatting.`) and renumbered steps 6–7 to 5–6.
- **`content/local-dashboard/init-prompt.md`**
  - Replaced `without ESLint` with `--biome` in step 1.
  - Removed step 4 (`Install and initialize @biomejs/biome.`) and renumbered step 5 to 4.
- **`content/fullstack-no-auth/init-prompt.md`**
  - Frontend (`A. Frontend Setup`): replaced `without ESLint` with `--biome` in step 1, and removed `and initialize @biomejs/biome` from step 3.
  - Backend (`B. Backend Setup`): kept `@biomejs/biome` intact.
- **`content/fullstack-auth/init-prompt.md`**
  - Frontend (`A. Frontend Setup`): replaced `without ESLint` with `--biome` in step 1, and removed `and initialize @biomejs/biome` from step 3.
  - Backend (`B. Backend Setup`): kept `@biomejs/biome` intact.
- **`content/ecommerce-saas/init-prompt.md`**
  - Frontend (`A. Frontend Setup`): replaced `without ESLint` with `--biome` in step 1, and removed `and initialize @biomejs/biome` from step 3.
  - Backend (`B. Backend Setup`): kept `@biomejs/biome` intact.

### `meta-prompt.md` (from `meta-prompts.md`)
- No `--eslint=false`, `"without ESLint"`, or Next.js Biome install/init steps existed; copied verbatim with 0 changes.

## 2. Require `"rootDir": "src"` and `"outDir": "dist"` in backend `tsconfig.json`
- **`content/fullstack-no-auth/setup-commands.md`**
  - Added `# TypeScript ও Biome ইনিশিয়ালাইজ (tsconfig.json-এ "rootDir": "src" এবং "outDir": "dist" সেট করুন)` above `pnpm tsc --init`.
- **`content/fullstack-auth/setup-commands.md`**
  - Added `# TypeScript ও Biome ইনিশিয়ালাইজ (tsconfig.json-এ "rootDir": "src" এবং "outDir": "dist" সেট করুন)` above `pnpm tsc --init`.
- **`content/ecommerce-saas/setup-commands.md`**
  - Added `# TypeScript ও Biome ইনিশিয়ালাইজ (tsconfig.json-এ "rootDir": "src" এবং "outDir": "dist" সেট করুন)` above `pnpm tsc --init`.
- **`content/fullstack-no-auth/init-prompt.md`**
  - Updated Backend step 1 to `tsconfig.json` with `strict: true`, `"rootDir": "src"`, `"outDir": "dist"`, no `any`.
- **`content/fullstack-auth/init-prompt.md`**
  - Updated Backend step 1 to `tsconfig.json` with `strict: true`, `"rootDir": "src"`, `"outDir": "dist"`.
- **`content/ecommerce-saas/init-prompt.md`**
  - Updated Backend step 1 to `tsconfig.json` with `strict: true`, `"rootDir": "src"`, `"outDir": "dist"`.

## 3. Load `.env` in backend run commands
- **`content/common/daily-commands.md`** (from `commands.md`)
  - Replaced `pnpm tsx watch src/server.ts` with `pnpm tsx watch --env-file=.env src/server.ts`.
  - Replaced `node dist/server.js` with `node --env-file=.env dist/server.js`.
