# Prompt Hub — Design Specification (Monochrome Workbench)

Use only the installed stack (Next.js App Router, TypeScript strict, Tailwind CSS v4, daisyUI v5, `lucide-react`, Biome, `pnpm`). Do not add features or dependencies.

## 1. Design direction
A calm, high-craft, pure black-and-white developer workbench. The user arrives to pick an instant template or customize their exact stack, inspect live commands/prompts, copy them, and start building immediately. No marketing hero, stock images, glassmorphism, or decorative animation.

## 2. Theme (pure monochrome custom daisyUI themes, light and dark)
Zero chromatic accent colors (no blue, indigo, green, amber, or red) anywhere in the UI:
- **Light (`prompt-light`)**: background `#FAFAFA`, surface `#FFFFFF`, elevated `#F4F4F5`, border `#E4E4E7`, strong border `#18181B`, text `#09090B`, muted `#52525B`, primary `#09090B`, on-primary `#FFFFFF`.
- **Dark (`prompt-dark`)**: background `#09090B`, surface `#111113`, elevated `#18181B`, border `#27272A`, strong border `#FAFAFA`, text `#FAFAFA`, muted `#A1A1AA`, primary `#FAFAFA`, on-primary `#09090B`.
- **Code blocks (both themes)**: background `#09090B`, header `#18181B`, border `#27272A`, text `#F4F4F5`, muted `#A1A1AA`.
- Semantic feedback (`Copied ✓`, `Copy failed`, errors, active selections) uses monochrome inversion, `1px`/`2px` borders, typography weight, and icons.
- Follow the system theme by default, remember a manual choice, and avoid a flash of the wrong theme.

## 3. Typography (`next/font`)
- UI text: Inter (`latin` subset), weights `400`, `500`, `600`, `700`.
- Code: JetBrains Mono (`latin` subset).
- Body `16px`, line-height `1.7`. H1 `30px` (`24px` mobile), H2 `20px`, H3 `18px`. Prose width max `70ch`.

## 4. Spacing and shape
4px spacing scale. Card padding `20px`, section gap `24px`/`32px`. Radius: cards `12px`, buttons and inputs `8px`. Crisp `1px` borders; shadows only on floating overlays if any.

## 5. Layout (Split-Pane Developer Workbench)
- **Header (sticky, `64px`)**: logo mark + `"Prompt Hub"`, quick section anchor links on desktop, light/dark theme toggle.
- **Instant Templates Bar**: 5 numbered 1-click project templates (`01`–`05` matching the 5 source setups) + reset button right below the page heading.
- **Desktop (`1024px` and up)**: two-pane grid (`12` columns: configuration controls on the left, sticky live output panel on the right) inside `max-w-[1360px]`.
- **Mobile (`< 1024px`, down to `360px`)**: clean single-column flow with `16px` horizontal padding and zero page-level horizontal scroll.

## 6. Code block & Output tabs
- Right-hand live output panel provides quick tabs (`Setup Commands`, `Init Prompt`, `AGENTS.md Prompt`, `Daily & .env`) updating in real time as options change.
- Header bar: content label, language badge, and always-visible copy button (`>= 44px` touch target).
- Copy states: `"Copy"`, `"Copied ✓"` (2 seconds), and `"Copy failed"`, announced via `aria-live="polite"`.
- Long prompts collapse to about `360px` with `"Show full prompt"`; Copy always copies full text.
- Daily commands table renders cleanly with individual copy buttons for Frontend (`Next.js`) and Backend (`Express + TS`).

## 7. States, motion, and accessibility
Loading skeletons matching layout, error fallback with retry, not-found page with link home, hover/focus/active/disabled states. Transitions `150ms` only. Respect `prefers-reduced-motion`. WCAG AA+ monochrome contrast, `2px` focus ring, semantic landmarks, skip-to-content link, `lang="en"` across UI and code blocks.
