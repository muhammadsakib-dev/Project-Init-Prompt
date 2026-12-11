import type {
  AuthFeatureId,
  AuthProviderId,
  BackendArchitectureId,
  FrameworkId,
  PaymentProviderId,
} from "@/types";

export interface AuthProviderMeta {
  id: AuthProviderId;
  label: string;
  description: string;
  frameworks: FrameworkId[];
  requiresServer: boolean;
  recommended?: boolean;
}

export const AUTH_PROVIDERS: AuthProviderMeta[] = [
  {
    id: "better-auth",
    label: "Better Auth",
    description:
      "TypeScript-first framework-agnostic auth with sessions, JWT & plugins",
    frameworks: ["nextjs", "react-vite", "nuxt"],
    requiresServer: true,
    recommended: true,
  },
  {
    id: "authjs",
    label: "Auth.js",
    description: "Official NextAuth / Auth.js adapters for Next.js & Express",
    frameworks: ["nextjs", "react-vite"],
    requiresServer: true,
  },
  {
    id: "clerk",
    label: "Clerk",
    description:
      "Managed user auth with drop-in UI components & Express/SSR middleware",
    frameworks: ["nextjs", "react-vite", "nuxt"],
    requiresServer: false,
  },
  {
    id: "supabase",
    label: "Supabase Auth",
    description:
      "Postgres-backed SSR auth with @supabase/ssr & Row Level Security",
    frameworks: ["nextjs", "react-vite", "nuxt"],
    requiresServer: false,
  },
];

export const AUTH_FEATURES: {
  id: AuthFeatureId;
  label: string;
  hint: string;
}[] = [
  {
    id: "email-password",
    label: "Email & Password",
    hint: "Credential signup, login & password reset",
  },
  {
    id: "oauth-google-github",
    label: "Google & GitHub OAuth",
    hint: "Social login callbacks & provider keys",
  },
  {
    id: "jwt-session",
    label: "Session / JWT Tokens",
    hint: "HTTP-only cookie sessions & token verification",
  },
  {
    id: "protected-routes",
    label: "Protected Routes",
    hint: "Server/middleware guards for private pages & APIs",
  },
  {
    id: "rbac",
    label: "Role-Based Access (RBAC)",
    hint: "Admin / User role checks & permissions",
  },
  {
    id: "db-adapter",
    label: "Database Adapter",
    hint: "Persist users & sessions in selected DB",
  },
];

export interface PaymentProviderMeta {
  id: PaymentProviderId;
  label: string;
  description: string;
  sdkPackage: string;
  envKeys: string[];
  recommended?: boolean;
}

export const PAYMENT_PROVIDERS: PaymentProviderMeta[] = [
  {
    id: "stripe",
    label: "Stripe",
    description: "Global cards, subscriptions, Checkout & webhook verification",
    sdkPackage: "stripe",
    envKeys: [
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    ],
    recommended: true,
  },
  {
    id: "sslcommerz",
    label: "SSLCommerz",
    description: "Bangladesh cards, bKash/Nagad MFS & IPN verification",
    sdkPackage: "sslcommerz-lts",
    envKeys: [
      "SSLCOMMERZ_STORE_ID",
      "SSLCOMMERZ_STORE_PASSWD",
      "SSLCOMMERZ_IS_LIVE",
    ],
  },
  {
    id: "lemon-squeezy",
    label: "Lemon Squeezy",
    description: "Merchant of record for SaaS subscriptions & license keys",
    sdkPackage: "@lemonsqueezy/lemonsqueezy.js",
    envKeys: ["LEMONSQUEEZY_API_KEY", "LEMONSQUEEZY_WEBHOOK_SECRET"],
  },
  {
    id: "paddle",
    label: "Paddle",
    description:
      "Global SaaS billing, tax compliance & Paddle Billing webhooks",
    sdkPackage: "@paddle/paddle-node-sdk",
    envKeys: ["PADDLE_API_KEY", "PADDLE_WEBHOOK_SECRET"],
  },
];

export function getCompatibleAuthProviders(
  framework: FrameworkId,
  backend: BackendArchitectureId,
): AuthProviderMeta[] {
  const hasServer = backend !== "frontend-only";
  return AUTH_PROVIDERS.filter(
    (p) => p.frameworks.includes(framework) && (!p.requiresServer || hasServer),
  );
}
