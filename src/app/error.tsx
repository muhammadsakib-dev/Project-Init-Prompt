"use client";

import { ErrorFallback } from "@/components";

export default function HomeError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      title="Failed to load Prompt Hub"
      description="Please try again or return to the home workbench."
      onRetry={() => retry()}
    />
  );
}
