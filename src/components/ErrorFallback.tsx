"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
    <div
      role="alert"
      className="mx-auto mt-10 max-w-[560px] rounded-xl border border-border bg-card p-8 text-center"
    >
      <div className="mx-auto flex size-10 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-lg font-semibold text-foreground">{title}</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button type="button" size="lg" onClick={onRetry} className="gap-1.5">
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Try again</span>
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="outline"
          size="lg"
        >
          Back to overview
        </Button>
      </div>
    </div>
  );
}
