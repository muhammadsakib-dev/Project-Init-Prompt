import type { Metadata } from "next";
import { PromptsClient } from "./PromptsClient";

export const metadata: Metadata = {
  title: "Agent Prompts",
  description:
    "Inspect and copy Full Bootstrap, Structure & Rules Only, and Day-2 feature prompts for your active stack.",
};

export default function PromptsPage() {
  return <PromptsClient />;
}
