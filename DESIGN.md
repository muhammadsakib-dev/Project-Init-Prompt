# Prompt Hub — Design Specification (One-Click Setup Builder)

Use only the installed stack (Next.js App Router, TypeScript strict, Tailwind CSS v4, shadcn/ui, `lucide-react`, Biome, `pnpm`).

## 1. Design Direction
A calm, translucent developer workbench built with shadcn/ui (Base UI primitives + CVA) preserving Warm Mineral Stone (`#F7F7F4`) + Botanical Forest Pine (`#1F6E58`) tokens across light and dark modes.

## 2. Routes & Navigation
- **Header (`56px` sticky translucent bar)**: Brand mark, route links (`Setup Builder` `/` & `Templates` `/templates`), and light/dark `ThemeToggle`.
- **Home (`/` — 5-Step Configuration Wizard + Quick Presets + 1-Click Launchpad)**:
  - **Quick Presets Bar**: 1-click starter presets for Next.js, React (Vite), and Nuxt.
  - **Steps 01–05**: Foundation (Name, Framework, Package Manager, Backend), Framework CLI Setup (all official `create-next-app` / Vite / Nuxt CLI options + live command preview), UI & Data Stack, Features & Ops (Auth, Payments, Docker, Git Hooks, Testing, Deploy), and Structure & Agent Brief.
  - **Desktop (`1024px+`)**: 12-column layout (`7` cols active step card + `5` cols sticky `Live Selection Summary` rail with instant 1-click `Copy Agent Prompt` and `Copy Script`).
  - **Summary View (One-Click Launchpad)**: Unified top launchpad with `AI Agent (1-Click Prompt)` (`Full Bootstrap` / `Structure & Rules Only`, merging CLI, configs, folder structure, and `AGENTS.md`) and `Terminal / Auto Script` (`setup-all.ps1` / `setup-all.sh` + File System Access API folder bundle), followed by 2 inspection tabs (`Inspect Files` and `Daily Commands & Day-2 Prompts`).
- **Templates Hub (`/templates`)**: Curated blueprints for Next.js, React (Vite), and Nuxt + locally saved user templates with 1-click `Agent Prompt` copy, 1-click `CLI` copy, JSON Export/Import backup, Launchpad Preview modal, and `"Customize"` builder handoff.
