import type { Metadata } from "next";
import { OverviewClient } from "./OverviewClient";

export const metadata: Metadata = {
  title: "Overview",
  description:
    "Personal stack builder generating clean manual setup commands and AGENTS.md clean-code rules.",
};

export default function OverviewPage() {
  return <OverviewClient />;
}
