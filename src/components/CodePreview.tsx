"use client";

import { Check, Copy, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCopyAction } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

interface Token {
  key: string;
  text: string;
  className?: string;
}

function makeTokens(items: { text: string; className?: string }[]): Token[] {
  let offset = 0;
  return items.map((item) => {
    const key = `${offset}-${item.text.length}`;
    offset += item.text.length;
    return { key, ...item };
  });
}

function tokenizeLine(line: string, language: string): Token[] {
  const trimmed = line.trimStart();
  if (
    trimmed.startsWith("#") &&
    (language === "bash" ||
      language === "powershell" ||
      language === "yaml" ||
      language === "dotenv" ||
      language === "dockerfile" ||
      language === "ini")
  ) {
    return makeTokens([{ text: line, className: "text-syn-comment" }]);
  }
  if (
    trimmed.startsWith("//") &&
    (language === "javascript" || language === "json")
  ) {
    return makeTokens([{ text: line, className: "text-syn-comment" }]);
  }
  if (language === "markdown") {
    if (/^#{1,6}\s/.test(trimmed)) {
      return makeTokens([
        { text: line, className: "font-semibold text-syn-key" },
      ]);
    }
    if (trimmed.startsWith("```")) {
      return makeTokens([{ text: line, className: "text-syn-keyword" }]);
    }
    if (/^[-*]\s/.test(trimmed)) {
      const idx = line.search(/[-*]\s/);
      return makeTokens([
        { text: line.slice(0, idx + 1), className: "text-syn-keyword" },
        { text: line.slice(idx + 1) },
      ]);
    }
    return makeTokens([{ text: line }]);
  }
  if (language === "dotenv" || language === "ini") {
    const eq = line.indexOf("=");
    if (eq > 0) {
      return makeTokens([
        { text: line.slice(0, eq), className: "text-syn-key" },
        { text: "=", className: "text-syn-punct" },
        { text: line.slice(eq + 1), className: "text-syn-string" },
      ]);
    }
    if (trimmed.startsWith("[")) {
      return makeTokens([
        { text: line, className: "font-medium text-syn-keyword" },
      ]);
    }
    return makeTokens([{ text: line }]);
  }
  if (language === "dockerfile") {
    const match = line.match(
      /^(\s*)(FROM|WORKDIR|COPY|RUN|ENV|EXPOSE|CMD|ENTRYPOINT|ARG|USER|AS)\b(.*)$/,
    );
    if (match) {
      return makeTokens([
        { text: match[1] },
        { text: match[2], className: "font-medium text-syn-keyword" },
        { text: match[3] },
      ]);
    }
    return makeTokens([{ text: line }]);
  }
  if (language === "json") {
    const raw: { text: string; className?: string }[] = [];
    const regex =
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|\b(-?\d+(?:\.\d+)?)\b/g;
    let last = 0;
    for (const match of line.matchAll(regex)) {
      const idx = match.index ?? 0;
      if (idx > last) raw.push({ text: line.slice(last, idx) });
      if (match[1] && match[2]) {
        raw.push({ text: match[1], className: "text-syn-key" });
        raw.push({ text: match[2], className: "text-syn-punct" });
      } else if (match[1]) {
        raw.push({ text: match[1], className: "text-syn-string" });
      } else if (match[3]) {
        raw.push({ text: match[3], className: "text-syn-keyword" });
      } else if (match[4]) {
        raw.push({ text: match[4], className: "text-syn-number" });
      }
      last = idx + match[0].length;
    }
    if (last < line.length) raw.push({ text: line.slice(last) });
    return makeTokens(raw);
  }
  if (language === "yaml") {
    const match = line.match(/^(\s*-?\s*)([\w.-]+)(:)(.*)$/);
    if (match) {
      return makeTokens([
        { text: match[1], className: "text-syn-punct" },
        { text: match[2], className: "text-syn-key" },
        { text: match[3], className: "text-syn-punct" },
        { text: match[4], className: "text-syn-string" },
      ]);
    }
    return makeTokens([{ text: line }]);
  }
  return makeTokens([{ text: line }]);
}

export function CodePreview({
  filename,
  language,
  content,
  description,
  className,
}: {
  filename: string;
  language: string;
  content: string;
  description?: string;
  className?: string;
}) {
  const { copyState, triggerCopy } = useCopyAction(
    content,
    undefined,
    `Copied ${filename}`,
  );
  const lines = content.split("\n");
  const byteSize = new TextEncoder().encode(content).length;
  const formattedSize =
    byteSize >= 1024 ? `${(byteSize / 1024).toFixed(1)} KB` : `${byteSize} B`;

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.split("/").pop() ?? "file.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-xl border border-ph-code-border bg-ph-code-bg",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ph-code-border bg-ph-code-surface px-4 py-2.5">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-mono text-xs font-medium text-foreground">
              {filename}
            </span>
            <Badge
              variant="outline"
              className="rounded px-1.5 font-mono text-[10.5px] text-muted-foreground"
            >
              {language}
            </Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              {lines.length} lines · {formattedSize}
            </span>
          </div>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="gap-1.5"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </Button>
          <Button
            type="button"
            variant={copyState === "copied" ? "default" : "outline"}
            size="sm"
            onClick={triggerCopy}
            className="gap-1.5"
          >
            {copyState === "copied" ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copyState === "copied" ? "Copied" : "Copy"}</span>
          </Button>
        </div>
      </div>

      <div className="scrollbar-thin max-h-[620px] overflow-auto">
        <pre className="py-3 font-mono text-[12.5px] leading-6 text-ph-code-text">
          <code>
            {lines.map((line, index) => {
              const tokens = tokenizeLine(line, language);
              return (
                <div
                  key={`${index}-${line.slice(0, 12)}`}
                  className="flex px-4 hover:bg-elevated/45"
                >
                  <span
                    aria-hidden="true"
                    className="mr-4 w-8 shrink-0 text-right text-[11.5px] text-ph-code-muted/65 select-none"
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 whitespace-pre">
                    {tokens.length === 0 || line === ""
                      ? "\n"
                      : tokens.map((tok) => (
                          <span key={tok.key} className={tok.className}>
                            {tok.text}
                          </span>
                        ))}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
