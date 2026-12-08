# Prompt Hub — Design Specification (Natural Mineral Workbench)

Use only the installed stack (Next.js App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui, `lucide-react`, Biome, `pnpm`). Do not add features or dependencies.

## 1. Design direction
A calm, clean, translucent developer workbench built with shadcn/ui (Base UI primitives + CVA) focused on clarity and minimal visual noise. The user selects a template or tailors their stack, copies ready-to-run commands or prompts with a single click, tracks setup progress, and begins building immediately.

## 2. Theme (Warm Mineral Stone + Botanical Forest Pine, light and dark)
Standard shadcn/ui CSS tokens (`--background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--muted`, `--accent`, `--border`, `--ring`) paired with natural mineral surfaces and restrained botanical pine/earth accents:
- **Light (`:root`)**: background `#F7F7F4`, card `#FFFFFF`, translucent glass `rgba(255,255,255,0.8)`, muted `#EFF1EC`, border `#E3E4DD`, text `#191C19`, muted text `#5D645C`, primary `#1F6E58` (Botanical Pine), accent `#EAF3EF` / `#165241`.
- **Dark (`.dark`)**: background `#111311`, card `#181B18`, translucent glass `rgba(24,27,24,0.8)`, muted `#202420`, border `#2A2F2A`, text `#F1F3EE`, muted text `#9CA39A`, primary `#1F735B`, accent `#162A23` / `#88D9BC`.
- **Code blocks (theme-adaptive)**: light mode uses warm mineral recessed frames (`#F3F4EF` bg, `#EAEDE6` header, `#DCDFD6` border, `#1D221E` text); dark mode uses organic charcoal frames (`#131613` bg, `#1B1F1B` header, `#2C322C` border, `#E5E8E2` text).
- Follow the system theme by default, remember a manual choice via `.dark` class + `localStorage`, and avoid a flash of the wrong theme.

## 3. Typography (`next/font`)
- UI text: Inter (`latin` subset), weights `400`, `500`, `600`, `700`.
- Code: JetBrains Mono (`latin` subset).
- Body `16px`, line-height `1.65`.

## 4. Layout (Clean Split-Pane Workbench)
- **Header (sticky, `56px`)**: translucent glass bar with brand mark + light/dark `ThemeToggle` with shadcn `Tooltip`.
- **Templates Card**: 5 compact horizontal templates (`01`–`05`) inside a shadcn `Card` with `Tooltip` details and `Reset` button.
- **Desktop (`1024px` and up)**: 12-column split workbench (`5` cols `Collapsible` `Card` configuration controls, `7` cols live output `Card`) inside `max-w-[1320px]`. Secondary structure & clean-code rules stay neatly collapsed until needed.
- **Mobile (`< 1024px`)**: single-column flow with zero horizontal overflow.

## 5. Live Output Panel & Checklist Utility
- Right-hand `Card` displays concise expandable `Badge` stack summary, optional Folder Tree toggle, and shadcn `Tabs` (`Project Setup`, `AGENTS.md`, `Daily Commands`).
- Inside `Project Setup`, shadcn `Tabs` switch between `Setup Commands` (Bash / PowerShell switcher, shadcn `Progress` bar, `Copy All`, `Collapsible` steps with `Checkbox`, and file downloads) and `Init Prompt`.
- Daily commands use shadcn `Input` search filtering and shadcn `Table` / mobile `Card` rows with individual copy buttons.
