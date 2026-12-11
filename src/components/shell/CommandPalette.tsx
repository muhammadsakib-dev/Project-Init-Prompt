"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { CornerDownLeft, Search } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { Kbd } from "@/components/Kbd";
import { onOpenCommandPalette } from "@/lib/ui-preferences";
import { cn } from "@/lib/utils";
import { type PaletteCommand, usePaletteCommands } from "./palette-commands";

const GROUP_ORDER: PaletteCommand["group"][] = [
  "Navigate",
  "Actions",
  "Templates",
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const commands = usePaletteCommands();
  const listId = useId();

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    const unsubscribe = onOpenCommandPalette(() => setOpen(true));
    return () => {
      window.removeEventListener("keydown", handleKey);
      unsubscribe();
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = needle
      ? commands.filter((cmd) =>
          `${cmd.label} ${cmd.keywords}`.toLowerCase().includes(needle),
        )
      : commands;
    return GROUP_ORDER.flatMap((group) =>
      matches.filter((cmd) => cmd.group === group),
    );
  }, [commands, query]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery("");
      setActiveIndex(0);
    }
  };

  const runCommand = (cmd: PaletteCommand) => {
    handleOpenChange(false);
    cmd.run();
  };

  const handleInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (prev) =>
          (prev - 1 + Math.max(filtered.length, 1)) %
          Math.max(filtered.length, 1),
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const cmd = filtered[activeIndex];
      if (cmd) runCommand(cmd);
    }
  };

  useEffect(() => {
    if (!open) return;
    document
      .getElementById(`${listId}-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, listId, open]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Popup className="fixed top-[12vh] left-1/2 z-50 flex max-h-[70vh] w-[min(620px,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl shadow-black/20 transition-[opacity,transform] duration-150 ease-out outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
          <DialogPrimitive.Title className="sr-only">
            Command palette
          </DialogPrimitive.Title>
          <div className="flex items-center gap-2.5 border-b border-border px-4">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={
                filtered[activeIndex] ? `${listId}-${activeIndex}` : undefined
              }
              aria-label="Search commands"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKey}
              placeholder="Type a command, page, or template…"
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <Kbd>Esc</Kbd>
          </div>

          <div
            id={listId}
            role="listbox"
            aria-label="Commands"
            className="scrollbar-thin flex-1 overflow-y-auto p-2"
          >
            {filtered.length === 0 ? (
              <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
                No results for “{query}”
              </p>
            ) : (
              filtered.map((cmd, index) => {
                const Icon = cmd.icon;
                const showGroup =
                  index === 0 || filtered[index - 1]?.group !== cmd.group;
                const active = index === activeIndex;
                return (
                  <div key={cmd.id}>
                    {showGroup ? (
                      <p className="px-2.5 pt-2.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {cmd.group}
                      </p>
                    ) : null}
                    <div
                      id={`${listId}-${index}`}
                      role="option"
                      tabIndex={-1}
                      aria-selected={active}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={() => runCommand(cmd)}
                      onKeyDown={(e) => e.key === "Enter" && runCommand(cmd)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-[13px]",
                        active
                          ? "bg-elevated text-foreground"
                          : "text-foreground/90",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          active ? "text-primary" : "text-muted-foreground",
                        )}
                        aria-hidden="true"
                      />
                      <span className="shrink-0 font-medium">{cmd.label}</span>
                      {cmd.hint ? (
                        <span className="min-w-0 truncate text-xs text-muted-foreground">
                          {cmd.hint}
                        </span>
                      ) : null}
                      {active ? (
                        <CornerDownLeft
                          className="ml-auto size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center gap-4 border-t border-border bg-elevated/50 px-4 py-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> Navigate
            </span>
            <span className="flex items-center gap-1">
              <Kbd>↵</Kbd> Run
            </span>
            <span className="ml-auto flex items-center gap-1">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd> Toggle
            </span>
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
