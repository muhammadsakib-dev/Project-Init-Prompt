"use client";

import { Check, Search } from "lucide-react";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface ChoiceOptionItem<T extends string = string> {
  id: T;
  label: string;
  description?: string;
  hint?: string;
  recommended?: boolean;
  meta?: string;
}

export function SingleSelectGrid<T extends string>({
  label,
  options,
  value,
  onChange,
  columns = 2,
}: {
  label?: string;
  options: ChoiceOptionItem<T>[];
  value: T;
  onChange: (next: T) => void;
  columns?: 2 | 3 | 4;
}) {
  const groupId = useId();
  const [filter, setFilter] = useState("");
  const showSearch = options.length >= 6;
  const visibleOptions =
    showSearch && filter.trim()
      ? options.filter((opt) =>
          `${opt.label} ${opt.description ?? ""} ${opt.hint ?? ""} ${opt.meta ?? ""}`
            .toLowerCase()
            .includes(filter.trim().toLowerCase()),
        )
      : options;
  const gridCols =
    columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : columns === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2";

  return (
    <fieldset className="space-y-2.5 border-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label ? (
          <legend className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </legend>
        ) : null}
        {showSearch ? (
          <div className="relative w-44">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter options…"
              aria-label={`Filter ${label ?? "options"}`}
              className="h-7 pl-7 text-xs"
            />
          </div>
        ) : null}
      </div>
      <div className={cn("grid grid-cols-1 gap-2.5", gridCols)}>
        {visibleOptions.map((opt) => {
          const selected = opt.id === value;
          const desc = opt.description ?? opt.hint;
          const radioId = `${groupId}-${opt.id}`;
          return (
            <label
              key={opt.id}
              htmlFor={radioId}
              className={cn(
                "flex min-h-[56px] w-full cursor-pointer flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all focus-within:ring-2 focus-within:ring-ring/50",
                selected
                  ? "border-primary bg-primary/[0.06] ring-1 ring-primary/30"
                  : "border-border bg-card hover:border-foreground/25 hover:bg-muted/35",
              )}
            >
              <input
                id={radioId}
                type="radio"
                name={groupId}
                value={opt.id}
                checked={selected}
                onChange={() => onChange(opt.id)}
                className="sr-only"
              />
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  {opt.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {opt.recommended ? (
                    <Badge variant="secondary" className="text-[10px]">
                      Recommended
                    </Badge>
                  ) : null}
                  {selected ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
              </div>
              {desc ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              ) : null}
              {opt.meta ? (
                <p className="mt-0.5 font-mono text-[11px] text-primary">
                  {opt.meta}
                </p>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function MultiSelectGrid<T extends string>({
  idPrefix,
  label,
  options,
  values,
  onToggle,
  columns = 2,
}: {
  idPrefix: string;
  label?: string;
  options: ChoiceOptionItem<T>[];
  values: T[];
  onToggle: (id: T) => void;
  columns?: 2 | 3;
}) {
  const [filter, setFilter] = useState("");
  const showSearch = options.length >= 6;
  const visibleOptions =
    showSearch && filter.trim()
      ? options.filter((opt) =>
          `${opt.label} ${opt.description ?? ""} ${opt.hint ?? ""}`
            .toLowerCase()
            .includes(filter.trim().toLowerCase()),
        )
      : options;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label ? (
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
        ) : null}
        {showSearch ? (
          <div className="relative w-44">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter options…"
              aria-label={`Filter ${label ?? "options"}`}
              className="h-7 pl-7 text-xs"
            />
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          "grid grid-cols-1 gap-2.5",
          columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {visibleOptions.map((opt) => {
          const checked = values.includes(opt.id);
          const inputId = `${idPrefix}-${opt.id}`;
          const desc = opt.description ?? opt.hint;

          return (
            <label
              key={opt.id}
              htmlFor={inputId}
              className={cn(
                "flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                checked
                  ? "border-primary bg-primary/[0.06]"
                  : "border-border bg-card hover:bg-muted/35",
              )}
            >
              <Checkbox
                id={inputId}
                checked={checked}
                onCheckedChange={() => onToggle(opt.id)}
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {opt.label}
                  </span>
                  {opt.recommended ? (
                    <Badge variant="secondary" className="text-[10px]">
                      Rec
                    </Badge>
                  ) : null}
                </div>
                {desc ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                ) : null}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export function ToggleSettingRow({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3",
        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:bg-muted/30",
      )}
    >
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </label>
  );
}
