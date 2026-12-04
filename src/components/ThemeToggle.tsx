"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "prompt-hub-theme";
const THEME_EVENT = "prompt-hub-theme-change";

type ResolvedTheme = "prompt-light" | "prompt-dark";

function readActiveTheme(): ResolvedTheme {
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
  const handleMedia = () => callback();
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
        ? "Switch to light theme"
        : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ph-border bg-ph-surface text-ph-text transition-colors duration-150 hover:border-ph-border-strong hover:bg-ph-subtle active:scale-[0.98]"
    >
      {activeTheme === null ? (
        <Sun className="h-5 w-5 opacity-0" aria-hidden="true" />
      ) : isDark ? (
        <Sun className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
