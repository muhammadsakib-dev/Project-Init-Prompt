"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "prompt-hub-theme";
const THEME_EVENT = "prompt-hub-theme-change";

export type ResolvedTheme = "prompt-light" | "prompt-dark";

function readActiveTheme(): ResolvedTheme {
  return document.documentElement.classList.contains("dark")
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

  media.addEventListener("change", handleMedia);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, callback);

  return () => {
    media.removeEventListener("change", handleMedia);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getServerSnapshot(): ResolvedTheme | null {
  return null;
}

export function toggleTheme(): ResolvedTheme {
  const next: ResolvedTheme =
    readActiveTheme() === "prompt-dark" ? "prompt-light" : "prompt-dark";
  document.documentElement.classList.toggle("dark", next === "prompt-dark");
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
  return next;
}

export function useActiveTheme(): ResolvedTheme | null {
  return useSyncExternalStore(
    subscribeTheme,
    readActiveTheme,
    getServerSnapshot,
  );
}
