"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_CHANGE_EVENT = "prompt-hub-storage-change";
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

function readSnapshot<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return fallback;
  }

  const cached = snapshotCache.get(key);
  if (cached && cached.raw === raw) {
    return cached.value as T;
  }

  let parsed: T = fallback;
  if (raw !== null) {
    try {
      parsed = { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
    } catch {
      parsed = fallback;
    }
  }

  snapshotCache.set(key, { raw, value: parsed });
  return parsed;
}

export function useStoredState<T extends object>(
  key: string,
  fallback: T,
): [T, (updater: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    useCallback(
      (callback: () => void) => {
        const handleCustom = (event: Event) => {
          const detail = (event as CustomEvent<string>).detail;
          if (detail === key) callback();
        };
        const handleStorage = (event: StorageEvent) => {
          if (event.key === key) callback();
        };
        window.addEventListener(STORAGE_CHANGE_EVENT, handleCustom);
        window.addEventListener("storage", handleStorage);
        return () => {
          window.removeEventListener(STORAGE_CHANGE_EVENT, handleCustom);
          window.removeEventListener("storage", handleStorage);
        };
      },
      [key],
    ),
    () => readSnapshot(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = readSnapshot(key, fallback);
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      const serialized = JSON.stringify(next);
      snapshotCache.set(key, { raw: serialized, value: next });
      try {
        localStorage.setItem(key, serialized);
      } catch {
        // Ignore storage write errors in restricted browsing modes.
      }
      window.dispatchEvent(
        new CustomEvent(STORAGE_CHANGE_EVENT, { detail: key }),
      );
    },
    [fallback, key],
  );

  return [value, setValue];
}
