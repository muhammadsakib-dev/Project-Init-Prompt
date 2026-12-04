import type { Metadata } from "next";
import { getDailyCommands } from "@/lib/daily-commands";
import { HomeClient } from "./HomeClient";

export const metadata: Metadata = {
  title: "Prompt Hub — Custom Project & AI Prompt Workbench",
  description:
    "Select an instant template or customize your stack to generate setup commands, initialization prompts, and AGENTS.md rules.",
};

export default function HomePage() {
  return <HomeClient dailyCommands={getDailyCommands()} />;
}
