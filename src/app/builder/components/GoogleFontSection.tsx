"use client";

import { Type } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { SetupConfigPatch } from "@/lib/reconcile-config";
import {
  GOOGLE_MONO_FONTS,
  GOOGLE_SANS_FONTS,
  resolveGoogleFont,
} from "@/registry";
import type { ProjectSetupConfig } from "@/types";
import { SingleSelectGrid, ToggleSettingRow } from "./OptionCards";

export function GoogleFontSection({
  config,
  onPatch,
}: {
  config: ProjectSetupConfig;
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const isApiOnly =
    config.framework === "nextjs" && config.nextjs.router === "api";
  const resolved = resolveGoogleFont(config.googleFont);

  const loaderNote =
    config.framework === "nextjs"
      ? `Loads via next/font/google (${resolved.sansNextImport}${resolved.monoNextImport ? `, ${resolved.monoNextImport}` : ""})`
      : config.framework === "nuxt"
        ? "Loads via @nuxt/fonts module with CSS variables"
        : "Loads via Google Fonts CSS @import with CSS variables";

  return (
    <div className="space-y-3">
      <ToggleSettingRow
        id="google-font-enabled"
        title="Google Fonts"
        description={
          isApiOnly
            ? "Disabled in Next.js API-only mode"
            : "Add a Google Font pair (primary sans + optional monospace) to your starter config and agent prompt"
        }
        checked={config.googleFont.enabled}
        disabled={isApiOnly}
        onCheckedChange={(enabled) => onPatch({ googleFont: { enabled } })}
      />

      {config.googleFont.enabled ? (
        <div className="space-y-4 rounded-xl border border-primary/25 bg-muted/25 p-4">
          <SingleSelectGrid
            label="Primary Font (Sans)"
            value={config.googleFont.sans}
            onChange={(sans) => onPatch({ googleFont: { sans } })}
            options={GOOGLE_SANS_FONTS.map((font) => ({
              id: font.id,
              label: font.label,
              description: font.description,
              recommended: font.id === "inter",
            }))}
            columns={2}
          />

          {config.googleFont.sans === "custom" ? (
            <div className="space-y-1.5">
              <label
                htmlFor="custom-google-font"
                className="text-xs font-medium text-muted-foreground"
              >
                Custom Google Font Family Name
              </label>
              <Input
                id="custom-google-font"
                value={config.googleFont.customSans}
                onChange={(e) =>
                  onPatch({ googleFont: { customSans: e.target.value } })
                }
                placeholder="e.g. Playfair Display, Montserrat, Lora, Noto Sans"
                maxLength={60}
                className="text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                Use the exact family name from fonts.google.com.
              </p>
            </div>
          ) : null}

          <SingleSelectGrid
            label="Monospace Font (Optional)"
            value={config.googleFont.mono}
            onChange={(mono) => onPatch({ googleFont: { mono } })}
            options={GOOGLE_MONO_FONTS.map((font) => ({
              id: font.id,
              label: font.label,
            }))}
            columns={3}
          />

          <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/70 px-3 py-2 text-xs text-muted-foreground">
            <Type
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              <strong className="font-medium text-foreground">
                {resolved.summaryLabel}
              </strong>{" "}
              — {loaderNote}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
