import type { Metadata } from "next";
import { OverviewClient } from "./OverviewClient";

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Developer productivity workbench for configuring web stacks, generating AI prompts, inspecting config files, and exporting setup bundles.",
};

export default function OverviewPage() {
  return <OverviewClient />;
}
