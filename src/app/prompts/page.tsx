import type { Metadata } from "next";
import { PromptsClient } from "./PromptsClient";

export const metadata: Metadata = {
  title: "AGENTS.md Rules",
  description:
    "Inspect and copy clean-code AGENTS.md rules tailored to your active project stack.",
};

export default function PromptsPage() {
  return <PromptsClient />;
}
