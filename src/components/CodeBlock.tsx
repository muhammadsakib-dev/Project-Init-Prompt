"use client";

import { AlertCircle, Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { useState } from "react";
import { getCopyUiMeta, useCopyAction } from "@/lib/clipboard";

interface CodeBlockProps {
  label: string;
  language: string;
  content: string;
  variant?: "prompt" | "command";
  copyLabel?: string;
  onCopySuccess?: () => void;
}

export function CodeBlock({
  label,
  language,
  content,
  variant = "prompt",
  copyLabel,
  onCopySuccess,
}: CodeBlockProps) {
  const { copyState, triggerCopy } = useCopyAction(content, onCopySuccess);
  const [isExpanded, setIsExpanded] = useState(false);

  const lineCount = content.split("\n").length;
  const isLongPrompt =
    variant === "prompt" && (lineCount > 11 || content.length > 560);

  const { buttonText, announcement } = getCopyUiMeta(copyState);

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-ph-code-border bg-ph-code-bg text-ph-code-text">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ph-code-border bg-ph-code-surface px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium text-ph-code-text">
            {label}
          </span>
          <span className="shrink-0 rounded border border-ph-code-border bg-ph-code-bg px-2 py-0.5 font-mono text-xs text-ph-code-muted">
            {language} · {lineCount}L
          </span>
        </div>

        <button
          type="button"
          onClick={triggerCopy}
          className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ${
            copyState === "copied"
              ? "border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B]"
              : copyState === "failed"
                ? "border-dashed border-[#FAFAFA] bg-[#18181B] text-[#FAFAFA]"
                : "border-ph-code-border bg-ph-code-bg text-ph-code-text hover:border-[#FAFAFA]"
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
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[#09090B]/90"
          />
        )}
      </div>

      {isLongPrompt && (
        <div className="border-t border-ph-code-border bg-ph-code-surface px-4 py-1.5">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ph-code-text transition-opacity duration-150 hover:opacity-80"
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
