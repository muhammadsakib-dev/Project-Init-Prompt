import { sanitizeProjectName } from "@/lib/reconcile-config";
import type { FrameworkId, ProjectSetupConfig } from "@/types";

function publicEnvPrefix(framework: FrameworkId): string {
  switch (framework) {
    case "nextjs":
      return "NEXT_PUBLIC_";
    case "nuxt":
      return "NUXT_PUBLIC_";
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

  const targetDbLines = split ? beLines : feLines;
  if (
    config.database === "postgres-drizzle" ||
    config.database === "postgres-prisma"
  ) {
    targetDbLines.push(
      `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/${slug.replace(/-/g, "_")}"`,
    );
  } else if (config.database === "mongodb-mongoose") {
    targetDbLines.push(
      `MONGODB_URI="mongodb://localhost:27017/${slug.replace(/-/g, "_")}"`,
    );
  } else if (config.database === "supabase-db") {
    feLines.push(`${prefix}SUPABASE_URL=""`, `${prefix}SUPABASE_ANON_KEY=""`);
  }

  if (config.authEnabled) {
    const authTarget =
      split && config.authProvider !== "clerk" ? beLines : feLines;
    if (config.authProvider === "better-auth") {
      authTarget.push(
        'BETTER_AUTH_SECRET=""',
        `BETTER_AUTH_URL="${split ? "http://localhost:4000" : appUrl}"`,
      );
    } else if (config.authProvider === "authjs") {
      authTarget.push(
        'AUTH_SECRET=""',
        `AUTH_URL="${split ? "http://localhost:4000" : appUrl}"`,
      );
    } else if (config.authProvider === "clerk") {
      feLines.push(`${prefix}CLERK_PUBLISHABLE_KEY=""`);
      (split ? beLines : feLines).push('CLERK_SECRET_KEY=""');
    } else if (config.authProvider === "supabase") {
      feLines.push(`${prefix}SUPABASE_URL=""`, `${prefix}SUPABASE_ANON_KEY=""`);
    }

    if (config.authFeatures.includes("oauth-google-github")) {
      authTarget.push(
        'GOOGLE_CLIENT_ID=""',
        'GOOGLE_CLIENT_SECRET=""',
        'GITHUB_CLIENT_ID=""',
        'GITHUB_CLIENT_SECRET=""',
      );
    }
  }

  if (config.paymentsEnabled && config.backend !== "frontend-only") {
    const payTarget = split ? beLines : feLines;
    if (config.paymentProviders.includes("stripe")) {
      payTarget.push('STRIPE_SECRET_KEY=""', 'STRIPE_WEBHOOK_SECRET=""');
      feLines.push(`${prefix}STRIPE_PUBLISHABLE_KEY=""`);
    }
    if (config.paymentProviders.includes("sslcommerz")) {
      payTarget.push(
        'SSLCOMMERZ_STORE_ID=""',
        'SSLCOMMERZ_STORE_PASSWD=""',
        'SSLCOMMERZ_IS_LIVE="false"',
      );
    }
    if (config.paymentProviders.includes("lemon-squeezy")) {
      payTarget.push(
        'LEMONSQUEEZY_API_KEY=""',
        'LEMONSQUEEZY_WEBHOOK_SECRET=""',
      );
    }
    if (config.paymentProviders.includes("paddle")) {
      payTarget.push('PADDLE_API_KEY=""', 'PADDLE_WEBHOOK_SECRET=""');
    }
  }

  if (config.sentryMonitoring) {
    (split ? beLines : feLines).push('SENTRY_DSN=""');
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
