"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const DOC_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "workflow", label: "5-Step Workflow" },
  { id: "outputs", label: "Prompts & Scripts" },
  { id: "folder-export", label: "Folder Bundle Export" },
  { id: "reconciliation", label: "Auto-Reconciliation" },
  { id: "persistence", label: "Local Storage & URLs" },
  { id: "shortcuts", label: "Keyboard Shortcuts" },
] as const;

export function DocsToc() {
  const [activeId, setActiveId] = useState<string>(DOC_SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );

    for (const sec of DOC_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label="Table of contents"
      className="hidden lg:sticky lg:top-20 lg:block"
    >
      <p className="mb-2 px-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        On this page
      </p>
      <nav className="space-y-0.5 border-l border-border">
        {DOC_SECTIONS.map((sec) => {
          const active = sec.id === activeId;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className={cn(
                "-ml-px block border-l-2 py-1.5 pl-3 text-[13px] transition-colors",
                active
                  ? "border-primary font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:border-ph-border-strong hover:text-foreground",
              )}
            >
              {sec.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
