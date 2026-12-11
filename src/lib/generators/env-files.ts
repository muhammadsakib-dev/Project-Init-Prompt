import { sanitizeProjectName } from "@/lib/reconcile-config";
import type { FrameworkId, ProjectSetupConfig } from "@/types";

function publicEnvPrefix(framework: FrameworkId): string {
  switch (framework) {
    case "nextjs":
      return "NEXT_PUBLIC_";
    case "react-vite":
      return "VITE_";
  }
}

export function buildEnvFiles(config: ProjectSetupConfig): {
  frontendEnvExample: string | null;
  backendEnvExample: string | null;
} {
  const slug = sanitizeProjectName(config.projectName);
  const split = config.backend === "express-ts";
  const prefix = publicEnvPrefix(config.framework);
  const appUrl =
    config.framework === "react-vite"
      ? "http://localhost:5173"
      : "http://localhost:3000";

  const feLines: string[] = [];
  const beLines: string[] = [];

  if (split) {
    feLines.push(`${prefix}API_URL="http://localhost:4000/api"`);
    beLines.push(
      'NODE_ENV="development"',
      "PORT=4000",
      `CLIENT_ORIGIN="${appUrl}"`,
    );
  }

  const serverTarget = split ? beLines : feLines;

  if (config.database === "mongodb-mongoose") {
    serverTarget.push(
      `MONGODB_URI="mongodb://localhost:27017/${slug.replace(/-/g, "_")}"`,
    );
  }

  if (config.authEnabled) {
    serverTarget.push(
      'BETTER_AUTH_SECRET=""',
      `BETTER_AUTH_URL="${split ? "http://localhost:4000" : appUrl}"`,
    );
  }

  if (config.paymentsEnabled) {
    if (config.paymentProviders.includes("stripe")) {
      serverTarget.push('STRIPE_SECRET_KEY=""', 'STRIPE_WEBHOOK_SECRET=""');
      feLines.push(`${prefix}STRIPE_PUBLISHABLE_KEY=""`);
    }
    if (config.paymentProviders.includes("sslcommerz")) {
      serverTarget.push(
        'SSLCOMMERZ_STORE_ID=""',
        'SSLCOMMERZ_STORE_PASSWD=""',
        'SSLCOMMERZ_IS_LIVE="false"',
      );
    }
  }

  if (config.sentryMonitoring) {
    serverTarget.push('SENTRY_DSN=""');
  }

  return {
    frontendEnvExample:
      feLines.length > 0 ? Array.from(new Set(feLines)).join("\n") : null,
    backendEnvExample:
      split && beLines.length > 0
        ? Array.from(new Set(beLines)).join("\n")
        : null,
  };
}
