"use client";

import { useStoredState } from "@/lib/storage";

const OPEN_PALETTE_EVENT = "prompt-hub-open-palette";

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

export function onOpenCommandPalette(handler: () => void): () => void {
  window.addEventListener(OPEN_PALETTE_EVENT, handler);
  return () => window.removeEventListener(OPEN_PALETTE_EVENT, handler);
}

interface UiPreferences {
  sidebarCollapsed: boolean;
}

const DEFAULT_UI_PREFERENCES: UiPreferences = { sidebarCollapsed: false };

export function useUiPreferences() {
  return useStoredState<UiPreferences>(
    "prompt-hub.ui.v1",
    DEFAULT_UI_PREFERENCES,
  );
}
