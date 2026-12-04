"use client";

import { ErrorFallback } from "@/components";

export default function CustomizeError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      title="Failed to load Customize route"
      description="Please try again or return to the home workbench."
      onRetry={() => retry()}
    />
  );
}
