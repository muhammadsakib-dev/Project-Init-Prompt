"use client";

const OPEN_PALETTE_EVENT = "prompt-hub-open-palette";

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

export function onOpenCommandPalette(handler: () => void): () => void {
  window.addEventListener(OPEN_PALETTE_EVENT, handler);
  return () => window.removeEventListener(OPEN_PALETTE_EVENT, handler);
}
