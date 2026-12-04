"use client";

import { Terminal } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function HeaderBar() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-ph-border bg-ph-surface">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg pr-2 text-ph-text transition-opacity duration-150 hover:opacity-80"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ph-primary text-ph-on-primary">
              <Terminal className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">Prompt Hub</span>
          </Link>
          <span className="hidden rounded-md border border-ph-border bg-ph-subtle px-2 py-0.5 font-mono text-xs text-ph-muted sm:inline-block">
            Next.js · pnpm · Biome
          </span>
        </div>

        <nav
          aria-label="Section navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <a
            href="#instant-templates"
            className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-ph-muted transition-colors duration-150 hover:bg-ph-subtle hover:text-ph-text"
          >
            Templates
          </a>
          <a
            href="#builder-controls"
            className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-ph-muted transition-colors duration-150 hover:bg-ph-subtle hover:text-ph-text"
          >
            Options
          </a>
          <a
            href="#live-output"
            className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-ph-muted transition-colors duration-150 hover:bg-ph-subtle hover:text-ph-text"
          >
            Output
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
