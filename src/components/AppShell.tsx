"use client";

import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "./shell/AppSidebar";
import { CommandPalette } from "./shell/CommandPalette";
import { Toaster } from "./shell/Toaster";
import { TopBar } from "./shell/TopBar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delay={250}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>

        <div className="flex min-h-screen bg-background text-foreground">
          <AppSidebar />

          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
            <main
              id="main-content"
              className="mx-auto w-full max-w-[1280px] flex-1 overflow-x-clip px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
            >
              {children}
            </main>
          </div>
        </div>

        <CommandPalette />
        <Toaster />
      </TooltipProvider>
    </MotionConfig>
  );
}
