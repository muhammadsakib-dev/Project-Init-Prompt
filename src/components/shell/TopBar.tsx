"use client";

import { ChevronRight, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Kbd } from "@/components/Kbd";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { openCommandPalette } from "@/lib/ui-preferences";
import { MobileNav } from "./MobileNav";
import { findNavItem } from "./nav-items";

export function TopBar() {
  const pathname = usePathname();
  const current = findNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-ph-glass px-3 backdrop-blur-md sm:px-5">
      <MobileNav />

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
          <li className="hidden sm:block">
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Prompt Hub
            </Link>
          </li>
          <li aria-hidden="true" className="hidden text-border sm:block">
            <ChevronRight className="size-3.5 text-muted-foreground/60" />
          </li>
          <li
            className="truncate font-medium text-foreground"
            aria-current="page"
          >
            {current?.label ?? "Not found"}
          </li>
        </ol>
      </nav>

      <button
        type="button"
        onClick={openCommandPalette}
        aria-label="Search and run commands"
        aria-keyshortcuts="Control+K Meta+K"
        className="flex h-8 items-center gap-2 rounded-md border border-border bg-card px-2.5 text-[13px] text-muted-foreground transition-colors hover:border-ph-border-strong hover:text-foreground md:w-64"
      >
        <Search className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden flex-1 text-left md:inline">
          Search or jump to…
        </span>
        <span className="hidden items-center gap-0.5 md:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <ThemeToggle />

      <Button
        size="lg"
        nativeButton={false}
        render={<Link href="/builder" />}
        className="hidden gap-1.5 sm:inline-flex"
      >
        <Plus className="size-4" aria-hidden="true" />
        <span>New setup</span>
      </Button>
    </header>
  );
}
