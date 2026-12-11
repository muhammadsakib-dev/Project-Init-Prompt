import type { Metadata } from "next";
import { BuilderClient } from "./BuilderClient";

export const metadata: Metadata = {
  title: "Setup Builder",
  description:
    "Configure Next.js, React (Vite), or Nuxt stacks and generate AI agent prompts, setup scripts, and folder bundles.",
};

export default function BuilderPage() {
  return <BuilderClient />;
}
