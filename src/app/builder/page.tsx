import type { Metadata } from "next";
import { BuilderClient } from "./BuilderClient";

export const metadata: Metadata = {
  title: "Setup Builder",
  description:
    "Configure Next.js or React (Vite) stacks and generate manual setup commands, config files, and AGENTS.md clean-code rules.",
};

export default function BuilderPage() {
  return <BuilderClient />;
}
