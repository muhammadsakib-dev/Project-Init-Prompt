import { Home } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-[680px] bg-ph-glass backdrop-blur-sm">
      <CardContent className="p-6 text-center">
        <p className="font-mono text-sm font-semibold text-muted-foreground">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The route you requested does not exist in this workbench.
        </p>
        <div className="mt-6">
          <Button nativeButton={false} render={<Link href="/" />} size="lg">
            <Home className="size-4" aria-hidden="true" />
            <span>Back to workbench</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
