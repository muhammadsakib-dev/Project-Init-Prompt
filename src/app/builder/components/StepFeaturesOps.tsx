"use client";

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { SetupConfigPatch } from "@/lib/reconcile-config";
import { PAYMENT_PROVIDERS } from "@/registry";
import type {
  CompatibilityIssue,
  PaymentProviderId,
  ProjectSetupConfig,
} from "@/types";
import { MultiSelectGrid, ToggleSettingRow } from "./OptionCards";

export function StepFeaturesOps({
  config,
  issues,
  onPatch,
}: {
  config: ProjectSetupConfig;
  issues: CompatibilityIssue[];
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const isExpress = config.backend === "express-ts";

  const togglePayment = (id: PaymentProviderId) => {
    const next = config.paymentProviders.includes(id)
      ? config.paymentProviders.filter((item) => item !== id)
      : [...config.paymentProviders, id];
    onPatch({ paymentProviders: next });
  };

  return (
    <div className="space-y-5">
      {issues.length > 0 ? (
        <Alert className="border-ph-warning-border bg-ph-warning-soft text-ph-warning-text">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Notes</AlertTitle>
          <AlertDescription className="space-y-1 text-ph-warning-text/90">
            {issues.map((issue) => (
              <p key={issue.id}>
                <strong>{issue.title}:</strong> {issue.detail}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      <ToggleSettingRow
        id="toggle-better-auth"
        title="Better Auth"
        description="TypeScript-first authentication with sessions, OAuth & protected routes"
        checked={config.authEnabled}
        onCheckedChange={(authEnabled) =>
          onPatch({
            authEnabled,
            authProvider: authEnabled ? "better-auth" : "none",
          })
        }
      />

      <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
        <ToggleSettingRow
          id="toggle-payments-enabled"
          title="Payment Gateways"
          description="Install Stripe or SSLCommerz SDKs and add payment rules to AGENTS.md"
          checked={config.paymentsEnabled}
          onCheckedChange={(paymentsEnabled) => onPatch({ paymentsEnabled })}
        />
        {config.paymentsEnabled ? (
          <div className="pt-1">
            <MultiSelectGrid<PaymentProviderId>
              idPrefix="pay-prov"
              label="Providers"
              values={config.paymentProviders}
              onToggle={togglePayment}
              options={PAYMENT_PROVIDERS.map((p) => ({
                id: p.id,
                label: p.label,
                description: p.description,
                recommended: p.recommended,
              }))}
              columns={2}
            />
          </div>
        ) : null}
      </div>

      {isExpress ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ToggleSettingRow
            id="extra-security"
            title="API Security"
            description="Helmet + Rate Limit"
            checked={config.backendSecurity}
            onCheckedChange={(backendSecurity) => onPatch({ backendSecurity })}
          />
          <ToggleSettingRow
            id="extra-pino"
            title="Pino Logging"
            description="Structured JSON logs"
            checked={config.pinoLogging}
            onCheckedChange={(pinoLogging) => onPatch({ pinoLogging })}
          />
          <ToggleSettingRow
            id="extra-sentry"
            title="Sentry Monitoring"
            description="Error & trace SDK"
            checked={config.sentryMonitoring}
            onCheckedChange={(sentryMonitoring) =>
              onPatch({ sentryMonitoring })
            }
          />
        </div>
      ) : (
        <ToggleSettingRow
          id="extra-sentry"
          title="Sentry Monitoring"
          description="Optional error & trace SDK"
          checked={config.sentryMonitoring}
          onCheckedChange={(sentryMonitoring) => onPatch({ sentryMonitoring })}
        />
      )}
    </div>
  );
}
