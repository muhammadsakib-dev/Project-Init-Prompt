import type { PaymentProviderId } from "@/types";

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
];
