import type { CompatibilityIssue, ProjectSetupConfig } from "@/types";

export function detectCompatibilityIssues(
  config: ProjectSetupConfig,
): CompatibilityIssue[] {
  const issues: CompatibilityIssue[] = [];

  if (
    config.paymentsEnabled &&
    config.paymentProviders.includes("sslcommerz") &&
    config.language === "ts"
  ) {
    issues.push({
      id: "sslcommerz-types",
      severity: "info",
      step: "features-ops",
      title: "SSLCommerz Ambient Type Declaration",
      detail:
        "sslcommerz-lts ships without official .d.ts definitions; generated AGENTS.md includes the strict typing instruction.",
    });
  }

  if (
    config.framework === "react-vite" &&
    config.backend === "frontend-only" &&
    (config.paymentsEnabled || config.authEnabled)
  ) {
    issues.push({
      id: "vite-server-features",
      severity: "info",
      step: "foundation",
      title: "Server Endpoints Needed for Auth / Payments",
      detail:
        "React (Vite) Frontend-Only has no built-in server routes; pair Separate Express.js API for Better Auth and webhook secrets.",
    });
  }

  return issues;
}
