import type {
  CompatibilityIssue,
  ProjectSetupConfig,
  QualityToolId,
} from "@/types";

export function detectCompatibilityIssues(
  config: ProjectSetupConfig,
): CompatibilityIssue[] {
  const issues: CompatibilityIssue[] = [];
  const hasTool = (tool: QualityToolId) => config.qualityTools.includes(tool);

  if ((hasTool("lint-staged") || hasTool("commitlint")) && !hasTool("husky")) {
    issues.push({
      id: "git-hooks-need-husky",
      severity: "warning",
      step: "features-ops",
      title: "Git Hooks Require Husky",
      detail:
        "lint-staged and commitlint rely on Husky hooks to execute automatically on commit.",
      suggestion: "Enable Husky alongside lint-staged or commitlint.",
    });
  }

  if (
    config.authEnabled &&
    config.authFeatures.includes("db-adapter") &&
    config.database === "none"
  ) {
    issues.push({
      id: "auth-db-missing",
      severity: "warning",
      step: "ui-data",
      title: "Auth DB Adapter Needs a Database",
      detail:
        "Database Adapter is selected in Auth features while Database is set to None.",
      suggestion:
        "Choose PostgreSQL or MongoDB in UI & Data, or uncheck Database Adapter.",
    });
  }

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
    config.docker.enabled &&
    config.docker.generateCompose &&
    config.docker.services.length === 0
  ) {
    issues.push({
      id: "compose-no-services",
      severity: "info",
      step: "features-ops",
      title: "Docker Compose Without Backing Services",
      detail:
        "docker-compose.yml will define only your application container until Postgres, MongoDB, or Redis is selected.",
    });
  }

  return issues;
}
