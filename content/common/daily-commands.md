Common Daily Commands (Run Manually)
AI agents must not execute these commands automatically; run them in your terminal as needed:

| Task | Frontend (Next.js) | Backend (Express + TS) |
| --- | --- | --- |
| Start dev server | `pnpm dev` | `pnpm tsx watch --env-file=.env src/server.ts` |
| Production build | `pnpm build` | `pnpm tsc` |
| Production start | `pnpm start` | `node --env-file=.env dist/server.js` |
| Lint & format | `pnpm biome check --write .` | `pnpm biome check --write .` |
| Type check (no build) | `pnpm tsc --noEmit` | `pnpm tsc --noEmit` |
