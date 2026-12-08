"use client";

import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HeaderBar } from "./HeaderBar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <TooltipProvider delay={250}>
      <div className="flex min-h-screen flex-col overflow-x-clip bg-transparent text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to content
        </a>

        <HeaderBar />

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 lg:px-8 lg:py-7"
        >
          {children}
        </main>

        <footer className="mt-auto">
          <Separator className="opacity-70" />
          <div className="mx-auto max-w-[1320px] px-4 py-4 text-center text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Prompt Hub</span> ·
            Project Setup &amp; AI Rule Workbench
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
