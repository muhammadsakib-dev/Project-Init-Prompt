"use client";

import { ExternalLink, PackageCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { PackageRegistryMeta } from "@/types";

export function VerifyPackagesDialog({
  packages,
}: {
  packages: PackageRegistryMeta[];
}) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5">
            <PackageCheck className="size-4" aria-hidden="true" />
            <span>Verify Packages ({packages.length})</span>
          </Button>
        }
      />
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Verified npm Package Registry Links</DialogTitle>
          <DialogDescription>
            Every package emitted by the setup commands resolves directly to its
            official npm package page.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-1">
          {packages.map((pkg) => (
            <div
              key={`${pkg.scope}-${pkg.name}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <code className="font-mono text-xs font-semibold text-foreground">
                    {pkg.name}
                  </code>
                  <Badge variant="secondary" className="text-[10px] uppercase">
                    {pkg.scope}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{pkg.role}</p>
              </div>
              <a
                href={pkg.npmUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-primary hover:bg-muted"
              >
                <span>npm</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
