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
import { getCopyUiMeta, useCopyAction } from "@/lib/clipboard";

const LANG_BADGE_CLASS: Record<string, string> = {
  bash: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  powershell: "border-sky-500/30 bg-sky-500/15 text-sky-300",
  dotenv: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  markdown: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
  tree: "border-cyan-500/30 bg-cyan-500/15 text-cyan-300",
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
    LANG_BADGE_CLASS[language] ??
    "border-ph-code-border bg-ph-code-bg text-ph-code-muted";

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
    <div className="min-w-0 overflow-hidden rounded-xl border border-ph-code-border bg-ph-code-bg text-ph-code-text shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ph-code-border bg-ph-code-surface px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="hidden items-center gap-1.5 sm:flex"
            aria-hidden="true"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </span>
          <span className="truncate text-sm font-medium text-ph-code-text">
            {label}
          </span>
          <span
            className={`shrink-0 rounded border px-2 py-0.5 font-mono text-xs tabular-nums ${langStyle}`}
          >
            {language} · {lineCount}L
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {downloadName && (
            <button
              type="button"
              onClick={handleDownload}
              aria-label={`Download ${downloadName}`}
              title={`Download ${downloadName}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-ph-code-border bg-ph-code-bg px-2.5 text-xs font-medium text-ph-code-muted transition-colors duration-150 hover:border-indigo-400 hover:text-ph-code-text"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save</span>
            </button>
          )}

          <button
            type="button"
            onClick={triggerCopy}
            className={`inline-flex min-h-[40px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ${
              copyState === "copied"
                ? "border-emerald-500 bg-emerald-600 text-white"
                : copyState === "failed"
                  ? "border-rose-500 bg-rose-950 text-rose-200"
                  : "border-ph-code-border bg-ph-code-bg text-ph-code-text hover:border-indigo-400 hover:bg-indigo-600/20"
            }`}
          >
            {copyState === "copied" ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : copyState === "failed" ? (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {copyState === "idle" && copyLabel ? copyLabel : buttonText}
            </span>
          </button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      <div className="relative min-w-0">
        <pre
          className={`p-4 font-mono text-sm leading-6 text-ph-code-text ${
            variant === "prompt"
              ? "whitespace-pre-wrap break-words"
              : "overflow-x-auto whitespace-pre"
          } ${isLongPrompt && !isExpanded ? "max-h-[360px] overflow-hidden" : ""}`}
        >
          <code>{content}</code>
        </pre>

        {isLongPrompt && !isExpanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ph-code-bg to-transparent"
          />
        )}
      </div>

      {isLongPrompt && (
        <div className="border-t border-ph-code-border bg-ph-code-surface px-4 py-1.5">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-indigo-300 transition-colors duration-150 hover:text-indigo-200"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                <span>Collapse prompt</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                <span>Show full prompt</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
