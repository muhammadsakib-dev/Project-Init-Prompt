import type { Metadata } from "next";
import { CommandsClient } from "./CommandsClient";

export const metadata: Metadata = {
  title: "Daily Commands",
  description:
    "Categorized development, build, lint, test, git, and deployment commands tailored to your active stack.",
};

export default function CommandsPage() {
  return <CommandsClient />;
}
