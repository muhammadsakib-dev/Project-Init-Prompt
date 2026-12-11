"use client";

import { ErrorFallback } from "@/components";

export default function GeneratedFilesError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      title="Generated Files failed to load"
      description="Something went wrong while rendering this view. Your saved configuration is safe in local storage."
      onRetry={() => retry()}
    />
  );
}
