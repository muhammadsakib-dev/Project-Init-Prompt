"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";

interface ErrorFallbackProps {
  title: string;
  description: string;
  onRetry: () => void;
}

export function ErrorFallback({
  title,
  description,
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div className="mx-auto max-w-[720px] rounded-xl border border-ph-border bg-ph-surface p-6 text-center">
      <AlertTriangle
        className="mx-auto h-8 w-8 text-ph-text"
        aria-hidden="true"
      />
      <h1 className="mt-3 text-xl font-bold text-ph-text">{title}</h1>
      <p className="mt-1 text-sm text-ph-muted">{description}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ph-primary px-4 text-sm font-medium text-ph-on-primary transition-opacity duration-150 hover:opacity-85"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-ph-border bg-ph-subtle px-4 text-sm font-medium text-ph-text hover:border-ph-border-strong"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
