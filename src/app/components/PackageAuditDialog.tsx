"use client";

import { ExternalLink, ShieldCheck } from "lucide-react";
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

interface PackageAuditDialogProps {
  packages: PackageRegistryMeta[];
}

export function PackageAuditDialog({ packages }: PackageAuditDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 bg-card/80 text-xs text-muted-foreground hover:text-foreground"
          />
        }
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>Verify ({packages.length})</span>
      </DialogTrigger>

      <DialogContent className="max-h-[82vh] overflow-hidden sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Verified Package Registry</DialogTitle>
          <DialogDescription>
            Inspect official npm package pages before running install commands.
          </DialogDescription>
        </DialogHeader>

        <ul className="max-h-[55vh] space-y-1.5 overflow-y-auto pr-1">
          {packages.map((pkg) => (
            <li
              key={pkg.name}
              className="flex items-center justify-between gap-2 rounded-lg border border-border/75 bg-card/65 px-3 py-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-mono text-xs font-medium text-foreground">
                    {pkg.name}
                  </span>
                  <Badge
                    variant="outline"
                    className="h-4 rounded px-1.5 font-mono text-[10px] text-muted-foreground"
                  >
                    {pkg.scope}
                  </Badge>
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {pkg.role}
                </p>
              </div>

              <a
                href={pkg.npmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-border/80 bg-background px-2 font-mono text-[11px] text-accent-foreground transition-colors hover:border-primary hover:bg-accent"
              >
                <span>npm</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
