"use client";

import { Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStoredState } from "@/lib/storage";
import type {
  CustomPackageManager,
  DailyCommandRow,
  DailyCommandsData,
} from "@/types";
import {
  adaptCommandPm,
  CommandWithCopy,
  DailySnippetDialog,
} from "./DailySnippetDialog";

const CUSTOM_SNIPPETS_KEY = "prompt-hub-custom-daily-v1";
const INITIAL_SNIPPETS: { items: DailyCommandRow[] } = { items: [] };

interface DailyCommandsTableProps {
  commands: DailyCommandsData;
  packageManager: CustomPackageManager;
}

export function DailyCommandsTable({
  commands,
  packageManager,
}: DailyCommandsTableProps) {
  const [query, setQuery] = useState("");
  const [customStore, setCustomStore] = useStoredState<{
    items: DailyCommandRow[];
  }>(CUSTOM_SNIPPETS_KEY, INITIAL_SNIPPETS);

  const normalizedQuery = query.trim().toLowerCase();

  const mergedRows = useMemo(() => {
    const builtIn = commands.rows.map((row) => ({
      ...row,
      frontendCommand: adaptCommandPm(row.frontendCommand, packageManager),
      backendCommand: adaptCommandPm(row.backendCommand, packageManager),
    }));
    return [...builtIn, ...customStore.items];
  }, [commands.rows, customStore.items, packageManager]);

  const filteredRows = useMemo(() => {
    if (!normalizedQuery) return mergedRows;
    return mergedRows.filter(
      (row) =>
        row.task.toLowerCase().includes(normalizedQuery) ||
        row.frontendCommand.toLowerCase().includes(normalizedQuery) ||
        row.backendCommand.toLowerCase().includes(normalizedQuery),
    );
  }, [mergedRows, normalizedQuery]);

  const handleAddSnippet = (
    task: string,
    frontendCommand: string,
    backendCommand: string,
  ) => {
    const item: DailyCommandRow = {
      id: `custom-${Date.now()}`,
      task,
      frontendCommand,
      backendCommand,
      isCustom: true,
    };
    setCustomStore((prev) => ({ items: [...prev.items, item] }));
  };

  const handleDeleteSnippet = (id: string) => {
    setCustomStore((prev) => ({
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-xs text-muted-foreground">{commands.note}</p>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-52">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter commands..."
              aria-label="Filter daily commands"
              className="h-9 bg-card/80 pr-8 pl-8 text-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <DailySnippetDialog onAdd={handleAddSnippet} />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center text-xs text-muted-foreground">
          No commands matching{" "}
          <span className="font-mono text-accent-foreground">{query}</span>.
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border/80 bg-card/75 md:block">
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="bg-muted/70 hover:bg-muted/70">
                  <TableHead className="h-9 px-3.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Task
                  </TableHead>
                  <TableHead className="h-9 px-3.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Frontend
                  </TableHead>
                  <TableHead className="h-9 px-3.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Backend
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/40">
                    <TableCell className="px-3.5 py-2.5 font-medium text-foreground">
                      <div className="flex items-center gap-1.5">
                        <span>{row.task}</span>
                        {row.isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSnippet(row.id)}
                            aria-label={`Delete ${row.task}`}
                            className="rounded p-0.5 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="px-3.5 py-2.5">
                      <CommandWithCopy command={row.frontendCommand} />
                    </TableCell>
                    <TableCell className="px-3.5 py-2.5">
                      <CommandWithCopy command={row.backendCommand} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="space-y-2.5 md:hidden">
            {filteredRows.map((row) => (
              <li key={row.id}>
                <Card size="sm" className="gap-2.5 bg-card/75 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {row.task}
                    </p>
                    {row.isCustom && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDeleteSnippet(row.id)}
                        aria-label={`Delete ${row.task}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                        Frontend
                      </p>
                      <CommandWithCopy command={row.frontendCommand} />
                    </div>
                    <div>
                      <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                        Backend
                      </p>
                      <CommandWithCopy command={row.backendCommand} />
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
