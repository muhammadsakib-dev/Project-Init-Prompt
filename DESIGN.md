# Prompt Hub — Design Specification (Studio Workbench)

Use only the installed stack (Next.js App Router, TypeScript strict, Tailwind CSS v4, daisyUI v5, `lucide-react`, Biome, `pnpm`). Do not add features or dependencies.

## 1. Design direction
A crisp, studio-grade developer workbench built for immediate project initialization. The user arrives to pick an instant template or customize their exact stack, inspect live commands/prompts, copy or download files directly, track setup progress step-by-step, and start building immediately.

## 2. Theme (Slate + Indigo + Emerald/Amber custom daisyUI themes, light and dark)
High-contrast neutral slate surfaces paired with restrained semantic color accents:
- **Light (`prompt-light`)**: canvas `#F8FAFC`, surface `#FFFFFF`, elevated `#F1F5F9`, border `#E2E8F0`, strong border `#94A3B8`, text `#0F172A`, muted `#475569`, primary `#4F46E5` (Indigo 600), accent soft `#EEF2FF`.
- **Dark (`prompt-dark`)**: canvas `#090D16`, surface `#111827`, elevated `#1A2334`, border `#1E293B`, strong border `#475569`, text `#F8FAFC`, muted `#94A3B8`, primary `#4F46E5` (Indigo 600, hover `#6366F1`), accent soft `#1E1B4B`.
- **Semantic Accents (both themes)**:
  - **Indigo (`primary` / `accent`)**: active cards, primary tabs, mode switcher, progress bar in-progress state, section badges.
  - **Emerald (`success`)**: `Copied ✓`, completed checklist steps, `100% Ready to Build ✓`, bash language badge.
  - **Amber (`warning`)**: `+ Express` auto-backend tags, auto-backend notices, `Up Next` step highlight, `.env` badges.
  - **Rose (`danger`)**: `Copy failed`, error recovery states.
- **Code blocks (both themes)**: deep slate terminal frame (`#0B1120` bg, `#131C31` header, `#23304A` border, `#E2E8F0` text, `#94A3B8` muted).
- Follow the system theme by default, remember a manual choice, and avoid a flash of the wrong theme.

## 3. Typography (`next/font`)
- UI text: Inter (`latin` subset), weights `400`, `500`, `600`, `700`.
- Code: JetBrains Mono (`latin` subset).
- Body `16px`, line-height `1.7`. H1 `30px` (`24px` mobile), H2 `20px`, H3 `18px`. Prose width max `70ch`.

## 4. Spacing and shape
4px spacing scale. Card padding `20px`, section gap `24px`/`32px`. Radius: cards `12px`, buttons and inputs `8px`. Crisp `1px` borders with subtle surface shadows and zero layout-shifting transforms on buttons.

## 5. Layout (Split-Pane Developer Workbench)
- **Header (sticky, `64px`)**: gradient logo mark + `"Prompt Hub"`, `"copy & paste to start project"` pill badge, light/dark theme toggle.
- **Instant Templates Bar**: 5 numbered 1-click project templates (`01`–`05` matching the 5 source setups) + reset button right below the page heading.
- **Desktop (`1024px` and up)**: two-pane grid (`12` columns: configuration controls on the left, natural-scrolling live output panel on the right) inside `max-w-[1360px]`.
- **Mobile (`< 1024px`, down to `360px`)**: clean single-column flow with `16px` horizontal padding and zero page-level horizontal scroll.

## 6. Live Output Panel & Checklist Utility
- Right-hand live output panel scrolls naturally with the page and provides 3 top tabs (`1. Project Setup`, `2. AGENTS.md`, `3. Daily Commands`) updating in real time.
- Inside `1. Project Setup`, an interactive fixed toggle switches between `Setup Commands` (with Bash / PowerShell shell format switcher, step-by-step progress bar, `Copy & Mark Done`, and 1-click file downloads) and `Init Prompt`.
- Code blocks include language badge, line count, 1-click Copy, optional file Download, and collapsible preview for long prompts.
- Daily commands table renders with live command search filtering and individual copy buttons.

## 7. States, motion, and accessibility
Loading skeletons matching layout, error fallback with retry, not-found page with link home, hover/focus/disabled states. Color/border transitions `150ms` only (zero hover jump or scale jitter). Respect `prefers-reduced-motion`. WCAG AA+ contrast, `2px` focus ring, semantic landmarks, skip-to-content link, `lang="en"` across UI and code blocks.
