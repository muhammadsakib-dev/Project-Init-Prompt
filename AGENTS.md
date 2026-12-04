<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project: Prompt Hub

Frontend-only static personal reference site for AI prompts and setup commands across 5 project types. No backend, database, or authentication.

### Stack

- Next.js (App Router), TypeScript (`strict`), Tailwind CSS v4, daisyUI v5, `lucide-react`, Biome, `pnpm`
- Deploy target: Vercel

### Rules

- **NEVER** run `git commit`, `git push`, `pnpm dev`, or `pnpm build`.
- No dead code, unused imports, commented-out code, or `console.log`.
- Every `page.tsx` is a Server Component, exports `metadata`, and stays under ~15 lines; interactive UI goes in `*Client.tsx`.
- Every route has `loading.tsx` and `error.tsx`.
- Max 300 lines per file. Shared types live in root `types/` (`src/types/`) with a barrel export (`index.ts`).
- Feature structure: `page.tsx`, `loading.tsx`, `error.tsx`, `FeatureClient.tsx`, `components/index.ts`.
- All UI text, labels, prompts, and technical terms are in English.
