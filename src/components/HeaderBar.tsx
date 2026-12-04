"use client";

import { Terminal } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function HeaderBar() {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-ph-border bg-ph-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg pr-2 text-ph-text transition-opacity duration-150 hover:opacity-85"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
              <Terminal className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">Prompt Hub</span>
          </Link>
          <span className="hidden rounded-full border border-ph-accent-border/40 bg-ph-accent-soft px-2.5 py-0.5 font-mono text-xs font-medium text-ph-accent-text sm:inline-block">
            copy &amp; paste to start project
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
