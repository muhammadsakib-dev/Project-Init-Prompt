"use client";

export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export const TOAST_EVENT = "prompt-hub-toast";

let toastCounter = 0;

export function toast(
  title: string,
  options: { description?: string; variant?: ToastVariant } = {},
) {
  if (typeof window === "undefined") return;
  toastCounter += 1;
  const detail: ToastMessage = {
    id: toastCounter,
    title,
    description: options.description,
    variant: options.variant ?? "success",
  };
  window.dispatchEvent(new CustomEvent<ToastMessage>(TOAST_EVENT, { detail }));
}
