"use client";

import { AlertCircle, Check, Copy, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getCopyUiMeta, useCopyAction } from "@/lib/clipboard";
import type { CustomPackageManager } from "@/types";

export function adaptCommandPm(cmd: string, pm: CustomPackageManager): string {
  if (pm === "pnpm") return cmd;
  return cmd
    .replace(/^pnpm dev$/, "bun dev")
    .replace(/^pnpm build$/, "bun run build")
    .replace(/^pnpm start$/, "bun start")
    .replace(/^pnpm tsx watch /, "bun --watch ")
    .replace(/^pnpm biome /, "bunx biome ")
    .replace(/^pnpm tsc/, "bunx tsc");
}

function InlineCopyButton({ text }: { text: string }) {
  const { copyState, triggerCopy } = useCopyAction(text);
  const { buttonText, announcement } = getCopyUiMeta(copyState);

  return (
    <>
      <Button
        type="button"
        variant={copyState === "copied" ? "default" : "outline"}
        size="sm"
        onClick={triggerCopy}
        aria-label={`Copy ${text}`}
        className={`h-8 shrink-0 px-2.5 text-xs ${
          copyState === "copied"
            ? "bg-ph-success text-white hover:bg-ph-success"
            : copyState === "failed"
              ? "border-destructive bg-destructive/10 text-destructive"
              : "bg-card/85 text-muted-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground"
        }`}
      >
        {copyState === "copied" ? (
          <Check className="size-3" aria-hidden="true" />
        ) : copyState === "failed" ? (
          <AlertCircle className="size-3" aria-hidden="true" />
        ) : (
          <Copy className="size-3" aria-hidden="true" />
        )}
        <span>{buttonText}</span>
      </Button>
      <span className="sr-only" aria-live="polite">
        {announcement ? `${text}: ${announcement}` : ""}
      </span>
    </>
  );
}

export function CommandWithCopy({ command }: { command: string }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <div className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-ph-code-border bg-ph-code-bg px-2.5 py-1.5">
        <code className="whitespace-pre font-mono text-xs text-ph-code-text">
          {command}
        </code>
      </div>
      <InlineCopyButton text={command} />
    </div>
  );
}

interface DailySnippetDialogProps {
  onAdd: (task: string, fe: string, be: string) => void;
}

export function DailySnippetDialog({ onAdd }: DailySnippetDialogProps) {
  const [open, setOpen] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [feInput, setFeInput] = useState("");
  const [beInput, setBeInput] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!taskInput.trim() || !feInput.trim()) return;
    onAdd(taskInput.trim(), feInput.trim(), beInput.trim() || "—");
    setTaskInput("");
    setFeInput("");
    setBeInput("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 bg-card/80 text-xs"
          />
        }
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>Add</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Custom Command</DialogTitle>
          <DialogDescription>
            Save a recurring terminal snippet locally for quick access.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            type="text"
            value={taskInput}
            onChange={(event) => setTaskInput(event.target.value)}
            placeholder="Task (e.g. Drizzle push)"
            aria-label="Task name"
            required
          />
          <Input
            type="text"
            value={feInput}
            onChange={(event) => setFeInput(event.target.value)}
            placeholder="Frontend command (e.g. pnpm exec drizzle-kit push)"
            aria-label="Frontend command"
            className="font-mono text-xs"
            required
          />
          <Input
            type="text"
            value={beInput}
            onChange={(event) => setBeInput(event.target.value)}
            placeholder="Backend command (optional)"
            aria-label="Backend command"
            className="font-mono text-xs"
          />
          <DialogFooter>
            <Button
              type="submit"
              disabled={!taskInput.trim() || !feInput.trim()}
            >
              Save Snippet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
