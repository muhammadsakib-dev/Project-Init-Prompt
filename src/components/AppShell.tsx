"use client";

import { HeaderBar } from "./HeaderBar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-transparent text-ph-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ph-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ph-on-primary"
      >
        Skip to content
      </a>

      <HeaderBar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 lg:px-8 lg:py-8"
      >
        {children}
      </main>

      <footer className="border-t border-ph-border bg-ph-surface/80 py-4 text-center text-xs text-ph-muted">
        <div className="mx-auto max-w-[1360px] px-4">
          <span className="font-semibold text-ph-text">Prompt Hub</span> —
          Personal AI Prompt &amp; Project Setup Workbench
        </div>
      </footer>
    </div>
  );
}
