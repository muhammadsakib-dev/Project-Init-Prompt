"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { TOAST_EVENT, type ToastMessage } from "@/lib/toast";
import { cn } from "@/lib/utils";

const TOAST_DURATION_MS = 2800;
const MAX_TOASTS = 3;

const VARIANT_ICON = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
} as const;

const VARIANT_ICON_CLASS = {
  success: "text-ph-success",
  error: "text-destructive",
  info: "text-primary",
} as const;

export function Toaster() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timers = new Set<number>();
    const handleToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      setToasts((prev) => [...prev, detail].slice(-MAX_TOASTS));
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== detail.id));
        timers.delete(timer);
      }, TOAST_DURATION_MS);
      timers.add(timer);
    };
    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  const dismiss = (id: number) =>
    setToasts((prev) => prev.filter((item) => item.id !== id));

  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const Icon = VARIANT_ICON[item.variant];
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              role="status"
              className="pointer-events-auto flex items-start gap-2.5 rounded-lg border border-border bg-popover px-3.5 py-3 text-popover-foreground shadow-lg shadow-black/5"
            >
              <Icon
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  VARIANT_ICON_CLASS[item.variant],
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </section>
  );
}
