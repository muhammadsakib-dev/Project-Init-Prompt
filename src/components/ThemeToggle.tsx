"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toggleTheme, useActiveTheme } from "@/lib/theme";

export function ThemeToggle() {
  const activeTheme = useActiveTheme();
  const isDark = activeTheme === "prompt-dark";
  const label =
    activeTheme === null
      ? "Toggle theme"
      : isDark
        ? "Switch to light theme"
        : "Switch to dark theme";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={() => toggleTheme()}
            aria-label={label}
          />
        }
      >
        {activeTheme === null ? (
          <Sun className="size-4 opacity-0" aria-hidden="true" />
        ) : isDark ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}
