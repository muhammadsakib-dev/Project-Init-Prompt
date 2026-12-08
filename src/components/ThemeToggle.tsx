"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const STORAGE_KEY = "prompt-hub-theme";
const THEME_EVENT = "prompt-hub-theme-change";

type ResolvedTheme = "prompt-light" | "prompt-dark";

function readActiveTheme(): ResolvedTheme {
  if (document.documentElement.classList.contains("dark")) {
    return "prompt-dark";
  }
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "prompt-dark" || attr === "prompt-light") {
    return attr;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "prompt-dark"
    : "prompt-light";
}

function subscribeTheme(callback: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMedia = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== "prompt-light" && saved !== "prompt-dark") {
      document.documentElement.classList.toggle("dark", media.matches);
    }
    callback();
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  const handleCustom = () => callback();

  media.addEventListener("change", handleMedia);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, handleCustom);

  return () => {
    media.removeEventListener("change", handleMedia);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, handleCustom);
  };
}

function getServerSnapshot(): ResolvedTheme | null {
  return null;
}

export function ThemeToggle() {
  const activeTheme = useSyncExternalStore(
    subscribeTheme,
    readActiveTheme,
    getServerSnapshot,
  );

  const handleToggle = () => {
    const current = readActiveTheme();
    const next: ResolvedTheme =
      current === "prompt-dark" ? "prompt-light" : "prompt-dark";
    document.documentElement.classList.toggle("dark", next === "prompt-dark");
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const isDark = activeTheme === "prompt-dark";
  const label =
    activeTheme === null
      ? "Toggle theme"
      : isDark
        ? "Switch to light mode"
        : "Switch to dark mode";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            onClick={handleToggle}
            aria-label={label}
            className="bg-ph-glass backdrop-blur-sm"
          />
        }
      >
        {activeTheme === null ? (
          <Sun className="size-4 opacity-0" aria-hidden="true" />
        ) : isDark ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}
