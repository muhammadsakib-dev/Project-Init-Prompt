"use client";

import { Sparkles, Terminal } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type SetupMode = "commands" | "prompt";

interface SetupModeSwitchProps {
  mode: SetupMode;
  onChange: (mode: SetupMode) => void;
}

export function SetupModeSwitch({ mode, onChange }: SetupModeSwitchProps) {
  return (
    <Tabs
      value={mode}
      onValueChange={(value) => onChange(value as SetupMode)}
      className="w-full"
    >
      <TabsList className="grid h-9 w-full grid-cols-2">
        <TabsTrigger value="commands" className="gap-1.5 text-xs">
          <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Setup Commands</span>
        </TabsTrigger>
        <TabsTrigger value="prompt" className="gap-1.5 text-xs">
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Init Prompt</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
