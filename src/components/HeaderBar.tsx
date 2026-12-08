"use client";

import { Terminal } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function HeaderBar() {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border/75 bg-ph-glass backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg pr-2 text-foreground transition-opacity duration-150 hover:opacity-80"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Terminal className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            Prompt Hub
          </span>
        </Link>

        <ThemeToggle />
      </div>
    </header>
  );
}
