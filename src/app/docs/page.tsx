import type { Metadata } from "next";
import { DocsClient } from "./DocsClient";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Architecture reference, 5-step workflow, folder export, auto-reconciliation, and keyboard shortcuts for Prompt Hub.",
};

export default function DocsPage() {
  return <DocsClient />;
}
