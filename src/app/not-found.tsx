import { Home } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto mt-12 max-w-[520px] rounded-xl border border-border bg-card p-8 text-center">
      <p className="font-mono text-xs font-medium text-primary">404</p>
      <h1 className="mt-2 text-lg font-semibold text-foreground">
        Page not found
      </h1>
      <p className="mt-1 text-[13px] text-muted-foreground">
        The route you requested does not exist in Prompt Hub.
      </p>
      <div className="mt-6">
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          size="lg"
          className="gap-1.5"
        >
          <Home className="size-4" aria-hidden="true" />
          <span>Back to overview</span>
        </Button>
      </div>
    </div>
  );
}
