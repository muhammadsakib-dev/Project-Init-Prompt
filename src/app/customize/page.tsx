import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Customize — Prompt Hub",
  description: "Prompt Hub custom project & prompt workbench.",
};

export default function CustomizeRedirectPage() {
  redirect("/");
}
