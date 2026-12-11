import type { Metadata } from "next";
import { FilesClient } from "./FilesClient";

export const metadata: Metadata = {
  title: "Generated Files",
  description:
    "Explore generated config files, AGENTS.md rules, environment templates, and automated setup scripts.",
};

export default function FilesPage() {
  return <FilesClient />;
}
