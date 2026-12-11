"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";

export type CopyState = "idle" | "copied" | "failed";

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below if Clipboard API is unavailable.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getCopyUiMeta(copyState: CopyState): {
  buttonText: string;
  announcement: string;
} {
  if (copyState === "copied") {
    return {
      buttonText: "Copied ✓",
      announcement: "Copied to clipboard",
    };
  }
  if (copyState === "failed") {
    return {
      buttonText: "Copy failed",
      announcement: "Copy failed",
    };
  }
  return {
    buttonText: "Copy",
    announcement: "",
  };
}

export function useCopyAction(
  text: string,
  onCopied?: () => void,
  toastTitle = "Copied to clipboard",
) {
  const [status, setStatus] = useState<{ state: CopyState; forText: string }>({
    state: "idle",
    forText: text,
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerCopy = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const ok = await copyTextToClipboard(text);
    setStatus({ state: ok ? "copied" : "failed", forText: text });
    if (ok) {
      onCopied?.();
      toast(toastTitle);
    } else {
      toast("Copy failed", {
        variant: "error",
        description: "Your browser blocked clipboard access.",
      });
    }
    timerRef.current = window.setTimeout(() => {
      setStatus({ state: "idle", forText: text });
    }, 2000);
  };

  const copyState: CopyState = status.forText === text ? status.state : "idle";
  return { copyState, triggerCopy };
}
