"use client";

import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCopyUiMeta, useCopyAction } from "@/lib/clipboard";

const LANG_BADGE_CLASS: Record<string, string> = {
  bash: "border-ph-accent-border/45 bg-accent text-accent-foreground",
  powershell: "border-ph-accent-border/45 bg-accent text-accent-foreground",
  dotenv: "border-ph-warning-border/50 bg-ph-warning-soft text-ph-warning-text",
  markdown: "border-border bg-card text-muted-foreground",
  tree: "border-border bg-card text-muted-foreground",
};

interface CodeBlockProps {
  label: string;
  language: string;
  content: string;
  variant?: "prompt" | "command";
  copyLabel?: string;
  downloadName?: string;
  onCopySuccess?: () => void;
}

export function CodeBlock({
  label,
  language,
  content,
  variant = "prompt",
  copyLabel,
  downloadName,
  onCopySuccess,
}: CodeBlockProps) {
  const { copyState, triggerCopy } = useCopyAction(content, onCopySuccess);
  const [isExpanded, setIsExpanded] = useState(false);

  const lineCount = content.split("\n").length;
  const isLongPrompt =
    variant === "prompt" && (lineCount > 11 || content.length > 560);

  const { buttonText, announcement } = getCopyUiMeta(copyState);
  const langStyle =
    LANG_BADGE_CLASS[language] ?? "border-border bg-card text-muted-foreground";

  const handleDownload = () => {
    if (!downloadName) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-ph-code-border bg-ph-code-bg text-ph-code-text">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ph-code-border bg-ph-code-surface px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-xs font-medium text-ph-code-text">
            {label}
          </span>
          <Badge
            variant="outline"
            className={`shrink-0 rounded-md px-1.5 font-mono text-[11px] tabular-nums ${langStyle}`}
          >
            {language} · {lineCount}L
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          {downloadName && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownload}
              aria-label={`Download ${downloadName}`}
              title={`Download ${downloadName}`}
              className="h-8 bg-card/85 px-2.5 text-xs text-ph-code-muted hover:text-ph-code-text"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save</span>
            </Button>
          )}

          <Button
            type="button"
            variant={copyState === "copied" ? "default" : "outline"}
            size="sm"
            onClick={triggerCopy}
            className={`h-8 px-2.5 text-xs ${
              copyState === "copied"
                ? "border-ph-success bg-ph-success text-white hover:bg-ph-success"
                : copyState === "failed"
                  ? "border-destructive bg-destructive/10 text-destructive"
                  : "bg-card/90 text-ph-code-text hover:border-primary hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {copyState === "copied" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : copyState === "failed" ? (
              <AlertCircle className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>
              {copyState === "idle" && copyLabel ? copyLabel : buttonText}
            </span>
          </Button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      <div className="relative min-w-0">
        <pre
          className={`p-3.5 font-mono text-[13px] leading-6 text-ph-code-text ${
            variant === "prompt"
              ? "whitespace-pre-wrap break-words"
              : "overflow-x-auto whitespace-pre"
          } ${isLongPrompt && !isExpanded ? "max-h-[340px] overflow-hidden" : ""}`}
        >
          <code>{content}</code>
        </pre>

        {isLongPrompt && !isExpanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ph-code-bg to-transparent"
          />
        )}
      </div>

      {isLongPrompt && (
        <div className="border-t border-ph-code-border bg-ph-code-surface px-3.5 py-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="h-8 gap-1.5 px-2 text-xs text-accent-foreground hover:bg-accent/60"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="size-3.5" aria-hidden="true" />
                <span>Collapse prompt</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" aria-hidden="true" />
                <span>Show full prompt</span>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
