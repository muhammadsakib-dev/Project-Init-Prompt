import type { Metadata } from "next";
import { TemplatesClient } from "./TemplatesClient";

export const metadata: Metadata = {
  title: "Templates Hub — Prompt Hub",
  description:
    "Browse curated full-stack and frontend starter templates, preview configs, save bundles directly to disk, or customize in the Setup Builder.",
};

export default function TemplatesPage() {
  return <TemplatesClient />;
}
