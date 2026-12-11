"use client";

import { Check, Copy } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCopyAction } from "@/lib/clipboard";
import type { GeneratedBuilderOutput } from "@/types";

function CopyCmdCell({ cmd }: { cmd: string }) {
  const { copyState, triggerCopy } = useCopyAction(cmd);
  if (cmd === "—") {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <button
      type="button"
      onClick={triggerCopy}
      title="Copy command"
      className="group inline-flex items-center gap-1.5 text-left font-mono text-xs text-primary hover:underline"
    >
      <span>{cmd}</span>
      {copyState === "copied" ? (
        <Check className="size-3 shrink-0" aria-hidden="true" />
      ) : (
        <Copy
          className="size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

export function DailyCommandsPanel({
  output,
}: {
  output: GeneratedBuilderOutput;
}) {
  const hasBackend = output.dailyCommands.some((row) => row.backendCommand);

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold text-foreground">
          Stack-Specific Daily Commands
        </h3>
        <p className="text-xs text-muted-foreground">
          Generated dynamically for your selected package manager and linter.
          Click any command to copy.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>{hasBackend ? "Frontend" : "Command"}</TableHead>
            {hasBackend ? <TableHead>Backend (Express)</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {output.dailyCommands.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="text-xs font-medium text-foreground">
                {row.task}
              </TableCell>
              <TableCell>
                <CopyCmdCell cmd={row.frontendCommand} />
              </TableCell>
              {hasBackend ? (
                <TableCell>
                  <CopyCmdCell cmd={row.backendCommand ?? "—"} />
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
