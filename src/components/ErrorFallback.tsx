"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
    <Card className="mx-auto max-w-[680px] bg-ph-glass backdrop-blur-sm">
      <CardContent className="p-6 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-3 text-xl font-semibold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button type="button" size="lg" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Try again</span>
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/" />}
            variant="outline"
            size="lg"
          >
            Return home
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
