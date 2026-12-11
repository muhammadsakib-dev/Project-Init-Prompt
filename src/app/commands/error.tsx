"use client";

import { ErrorFallback } from "@/components";

export default function DailyCommandsError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorFallback
      title="Daily Commands failed to load"
      description="Something went wrong while rendering this view. Your saved configuration is safe in local storage."
      onRetry={() => retry()}
    />
  );
}
