"use client";

import { AlertCircle, Check, Copy, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { getCopyUiMeta, useCopyAction } from "@/lib/clipboard";
import type { DailyCommandsData } from "@/types";

function InlineCopyButton({ text }: { text: string }) {
  const { copyState, triggerCopy } = useCopyAction(text);
  const { buttonText, announcement } = getCopyUiMeta(copyState);

  return (
    <>
      <button
        type="button"
        onClick={triggerCopy}
        aria-label={`Copy ${text}`}
        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 ${
          copyState === "copied"
            ? "border-ph-success bg-ph-success text-white"
            : copyState === "failed"
              ? "border-ph-danger bg-ph-danger-soft text-ph-danger-text"
              : "border-ph-border bg-ph-surface text-ph-text hover:border-ph-primary hover:bg-ph-accent-soft hover:text-ph-accent-text"
        }`}
      >
        {copyState === "copied" ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : copyState === "failed" ? (
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{buttonText}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {announcement ? `${text}: ${announcement}` : ""}
      </span>
    </>
  );
}

function CommandWithCopy({ command }: { command: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <div className="min-w-0 flex-1 overflow-x-auto rounded-md border border-ph-code-border bg-ph-code-bg px-2.5 py-1.5">
        <code className="whitespace-pre font-mono text-xs text-ph-code-text">
          {command}
        </code>
      </div>
      <InlineCopyButton text={command} />
    </div>
  );
}

interface DailyCommandsTableProps {
  commands: DailyCommandsData;
}

export function DailyCommandsTable({ commands }: DailyCommandsTableProps) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredRows = useMemo(() => {
    if (!normalizedQuery) return commands.rows;
    return commands.rows.filter(
      (row) =>
        row.task.toLowerCase().includes(normalizedQuery) ||
        row.frontendCommand.toLowerCase().includes(normalizedQuery) ||
        row.backendCommand.toLowerCase().includes(normalizedQuery),
    );
  }, [commands.rows, normalizedQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ph-muted">{commands.note}</p>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ph-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter commands..."
            aria-label="Filter daily commands"
            className="h-10 w-full rounded-lg border border-ph-border bg-ph-bg pr-9 pl-9 text-sm text-ph-text placeholder:text-ph-muted focus:border-ph-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-ph-muted hover:text-ph-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ph-border bg-ph-bg p-6 text-center text-sm text-ph-muted">
          No commands matching{" "}
          <span className="font-mono text-ph-accent-text">{query}</span>.
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-ph-border bg-ph-surface shadow-sm md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-ph-border bg-ph-accent-soft/60 text-xs font-semibold text-ph-accent-text">
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Frontend (Next.js)</th>
                  <th className="px-4 py-3">Backend (Express + TS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ph-border">
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors duration-150 hover:bg-ph-subtle/50"
                  >
                    <td className="px-4 py-3 font-medium text-ph-text">
                      {row.task}
                    </td>
                    <td className="px-4 py-3">
                      <CommandWithCopy command={row.frontendCommand} />
                    </td>
                    <td className="px-4 py-3">
                      <CommandWithCopy command={row.backendCommand} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {filteredRows.map((row) => (
              <li
                key={row.id}
                className="min-w-0 space-y-3 overflow-hidden rounded-xl border border-ph-border bg-ph-surface p-4"
              >
                <p className="text-sm font-semibold text-ph-text">{row.task}</p>
                <div className="space-y-2">
                  <div>
                    <p className="mb-1 text-xs font-medium text-ph-muted">
                      Frontend (Next.js)
                    </p>
                    <CommandWithCopy command={row.frontendCommand} />
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-medium text-ph-muted">
                      Backend (Express + TS)
                    </p>
                    <CommandWithCopy command={row.backendCommand} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
