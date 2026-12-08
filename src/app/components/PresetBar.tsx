"use client";

import { BookmarkPlus, Check, RotateCcw, Share2, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CUSTOMIZE_PRESETS,
  findMatchingPresetId,
} from "@/data/customize-presets";
import { useCopyAction } from "@/lib/clipboard";
import { encodeStackSearchParams } from "@/lib/stack-url";
import type { CustomizeSelections, SavedCustomPreset } from "@/types";

interface PresetBarProps {
  selections: CustomizeSelections;
  savedPresets: SavedCustomPreset[];
  onApplyPreset: (presetSelections: CustomizeSelections) => void;
  onSaveCustomPreset: (label: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  onReset: () => void;
}

export function PresetBar({
  selections,
  savedPresets,
  onApplyPreset,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  onReset,
}: PresetBarProps) {
  const [saveOpen, setSaveOpen] = useState(false);
  const [presetTitle, setPresetTitle] = useState("");
  const activePresetId = findMatchingPresetId(selections);
  const activePreset = CUSTOMIZE_PRESETS.find((p) => p.id === activePresetId);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}?${encodeStackSearchParams(selections)}`
      : `?${encodeStackSearchParams(selections)}`;
  const { copyState: shareState, triggerCopy: copyShareUrl } =
    useCopyAction(shareUrl);

  const handleSaveSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = presetTitle.trim();
    if (!cleaned) return;
    onSaveCustomPreset(cleaned);
    setPresetTitle("");
    setSaveOpen(false);
  };

  return (
    <Card
      id="instant-templates"
      size="sm"
      className="gap-3 bg-ph-glass p-4 backdrop-blur-sm"
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 p-0">
        <div className="flex items-center gap-2.5">
          <h2
            id="instant-templates-heading"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Templates
          </h2>
          <Badge
            variant="outline"
            className={`font-mono text-[11px] font-medium ${
              activePreset
                ? "border-ph-accent-border/45 bg-accent text-accent-foreground"
                : "border-ph-warning-border/50 bg-ph-warning-soft text-ph-warning-text"
            }`}
          >
            {activePreset ? activePreset.label : "Custom Stack"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyShareUrl}
            className={`h-8 text-xs ${
              shareState === "copied"
                ? "border-ph-success bg-ph-success text-white hover:bg-ph-success"
                : "bg-card/80 text-muted-foreground hover:text-foreground"
            }`}
          >
            {shareState === "copied" ? (
              <Check className="size-3" aria-hidden="true" />
            ) : (
              <Share2 className="size-3" aria-hidden="true" />
            )}
            <span>{shareState === "copied" ? "Link Copied" : "Share"}</span>
          </Button>

          <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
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
              <BookmarkPlus className="size-3" aria-hidden="true" />
              <span>Save</span>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Save Custom Preset</DialogTitle>
                <DialogDescription>
                  Save your current stack configuration locally for 1-click
                  reuse.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveSubmit} className="space-y-4">
                <Input
                  type="text"
                  value={presetTitle}
                  onChange={(event) => setPresetTitle(event.target.value)}
                  placeholder="e.g. Agency SaaS + Drizzle"
                  aria-label="Custom preset name"
                  maxLength={40}
                  autoFocus
                />
                <DialogFooter>
                  <Button type="submit" disabled={!presetTitle.trim()}>
                    Save Preset
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-8 bg-card/80 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5 p-0">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {CUSTOMIZE_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <Tooltip key={preset.id}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onApplyPreset({
                          ...preset.selections,
                          uiLibrary: selections.uiLibrary,
                          packageManager: selections.packageManager,
                        })
                      }
                      className={`flex min-h-[44px] flex-col justify-between gap-1.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                        active
                          ? "border-primary bg-accent/85"
                          : "border-border/80 bg-card/65 hover:border-ph-border-strong hover:bg-muted/70"
                      }`}
                    />
                  }
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        active
                          ? "text-accent-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {preset.order}
                    </span>
                    {active && (
                      <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-2.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block text-sm font-semibold leading-snug text-foreground">
                      {preset.label}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-muted-foreground">
                      {preset.summary}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs text-center">
                  {preset.whenToUse}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {savedPresets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="font-mono text-[11px] text-muted-foreground">
              Saved:
            </span>
            {savedPresets.map((saved) => (
              <div
                key={saved.id}
                className="inline-flex items-center overflow-hidden rounded-lg border border-border/80 bg-card/75"
              >
                <button
                  type="button"
                  onClick={() => onApplyPreset(saved.selections)}
                  className="px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {saved.label}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomPreset(saved.id)}
                  aria-label={`Delete ${saved.label}`}
                  className="border-l border-border/70 px-1.5 py-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
