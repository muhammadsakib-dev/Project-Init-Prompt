import type { Metadata } from "next";
import { FilesClient } from "./FilesClient";

export const metadata: Metadata = {
  title: "Generated Files",
  description:
    "Explore generated config files, AGENTS.md clean-code rules, environment templates, and manual setup commands.",
};

export default function FilesPage() {
  return <FilesClient />;
}
